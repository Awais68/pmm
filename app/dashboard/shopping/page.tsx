'use client'

import { useEffect, useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import LoadingSpinner from '@/components/LoadingSpinner'
import { Plus, Trash2, Edit, ShoppingCart, Check, FileText } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

interface ShoppingItem {
    title: string
    quantity: number
    price: number
    category?: string
    notes?: string
    isCompleted: boolean
}

interface ShoppingList {
    _id: string
    name: string
    items: ShoppingItem[]
    totalAmount: number
    isActive: boolean
    createdAt: string
}

export default function ShoppingPage() {
    const [lists, setLists] = useState<ShoppingList[]>([])
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingList, setEditingList] = useState<ShoppingList | null>(null)
    const [formData, setFormData] = useState({ name: '', isActive: true })
    const [items, setItems] = useState<ShoppingItem[]>([])
    const [newItem, setNewItem] = useState({ title: '', quantity: 1, price: 0, category: '', notes: '' })

    const { execute, loading } = useApi<ShoppingList[]>()

    const fetchLists = async () => {
        const result = await execute('/api/shopping')
        if (result) setLists(result)
    }

    useEffect(() => {
        fetchLists()
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.name.trim()) {
            toast.error('List name is required')
            return
        }

        const url = editingList ? `/api/shopping/${editingList._id}` : '/api/shopping'
        const method = editingList ? 'PUT' : 'POST'

        const result = await execute(
            url,
            {
                method,
                body: JSON.stringify({ name: formData.name, items, isActive: formData.isActive }),
            },
            { showSuccessToast: true, successMessage: editingList ? 'List updated!' : 'List created!' }
        )

        if (result) {
            setIsDialogOpen(false)
            resetForm()
            fetchLists()
        }
    }

    const deleteList = async (id: string) => {
        if (!confirm('Delete this shopping list?')) return
        await execute(`/api/shopping/${id}`, { method: 'DELETE' }, { showSuccessToast: true })
        fetchLists()
    }

    const toggleItemComplete = async (list: ShoppingList, itemIndex: number) => {
        const updatedItems = [...list.items]
        updatedItems[itemIndex].isCompleted = !updatedItems[itemIndex].isCompleted

        await execute(
            `/api/shopping/${list._id}`,
            {
                method: 'PUT',
                body: JSON.stringify({ ...list, items: updatedItems }),
            }
        )
        fetchLists()
    }

    const addItem = () => {
        if (!newItem.title.trim()) {
            toast.error('Item title is required')
            return
        }
        if (!newItem.category?.trim()) {
            toast.error('Category is required')
            return
        }
        setItems([...items, { ...newItem, isCompleted: false }])
        setNewItem({ title: '', quantity: 1, price: 0, category: '', notes: '' })
    }

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index))
    }

    const resetForm = () => {
        setFormData({ name: '', isActive: true })
        setItems([])
        setNewItem({ title: '', quantity: 1, price: 0, category: '', notes: '' })
        setEditingList(null)
    }

    const openEditDialog = (list: ShoppingList) => {
        setEditingList(list)
        setFormData({ name: list.name, isActive: list.isActive })
        setItems(list.items)
        setIsDialogOpen(true)
    }

    const calculateTotal = (items: ShoppingItem[]) => {
        return items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
    }

    const completedCount = (items: ShoppingItem[]) => {
        return items.filter(item => item.isCompleted).length
    }

    const groupByCategory = (items: ShoppingItem[]) => {
        const grouped: { [key: string]: ShoppingItem[] } = {}
        items.forEach(item => {
            const category = item.category || 'Uncategorized'
            if (!grouped[category]) {
                grouped[category] = []
            }
            grouped[category].push(item)
        })
        return grouped
    }

    const openNoteAsFile = (item: ShoppingItem) => {
        if (!item.notes) return

        const content = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Note: ${item.title}</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; line-height: 1.6; }
        h1 { color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px; margin-bottom: 20px; }
        .meta { color: #666; font-size: 14px; margin: 20px 0; background: #f9fafb; padding: 15px; border-radius: 8px; }
        .content { white-space: pre-wrap; margin: 20px 0; background: #fff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; }
        @media print { body { padding: 20px; } }
    </style>
</head>
<body>
    <h1>${item.title}</h1>
    <div class="meta">
        <strong>Category:</strong> ${item.category || 'Uncategorized'}<br/>
        <strong>Quantity:</strong> ${item.quantity}<br/>
        <strong>Price:</strong> ${formatCurrency(item.price)}<br/>
        <strong>Total:</strong> ${formatCurrency(item.quantity * item.price)}<br/>
        <strong>Status:</strong> ${item.isCompleted ? 'Completed ✓' : 'Pending'}
    </div>
    <div class="content">${item.notes.replace(/\n/g, '<br/>')}</div>
</body>
</html>
        `

        const blob = new Blob([content], { type: 'text/html' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${item.title.replace(/[^a-z0-9]/gi, '_')}_note.html`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
        toast.success('Note opened as file! You can print it as PDF from your browser.')
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Shopping Lists</h1>
                    <p className="text-muted-foreground mt-1">Manage multiple shopping lists with auto-calculated totals</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open: boolean) => {
                    setIsDialogOpen(open)
                    if (!open) resetForm()
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" /> New List
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{editingList ? 'Edit Shopping List' : 'Create Shopping List'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label htmlFor="title">List Title *</Label>
                                <Input
                                    id="title"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g., Weekly Groceries, Monthly Supplies"
                                    required
                                />
                            </div>

                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="isActive"
                                    checked={formData.isActive}
                                    onCheckedChange={(checked: boolean) => setFormData({ ...formData, isActive: checked })}
                                />
                                <Label htmlFor="isActive" className="cursor-pointer">Active List</Label>
                            </div>

                            <div className="border-t pt-4">
                                <h3 className="font-semibold mb-3">Items</h3>

                                {items.length > 0 && (
                                    <div className="space-y-2 mb-4">
                                        {items.map((item, index) => (
                                            <div key={index} className="flex items-center gap-2 p-2 border rounded">
                                                <div className="flex-1">
                                                    <span className="font-medium">{item.title}</span>
                                                    <span className="text-sm text-muted-foreground ml-2">
                                                        {item.quantity}x @ {formatCurrency(item.price)} = {formatCurrency(item.quantity * item.price)}
                                                    </span>
                                                    {item.category && <Badge variant="outline" className="ml-2">{item.category}</Badge>}
                                                    {item.notes && <div className="text-xs text-muted-foreground mt-1">Note: {item.notes}</div>}
                                                </div>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => removeItem(index)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                        <div className="text-right font-semibold">
                                            Total: {formatCurrency(calculateTotal(items))}
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <div className="grid grid-cols-12 gap-2">
                                        <div className="col-span-5">
                                            <Input
                                                placeholder="Item name *"
                                                value={newItem.title}
                                                onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <Input
                                                type="number"
                                                placeholder="Qty"
                                                min="1"
                                                value={newItem.quantity}
                                                onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 1 })}
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <Input
                                                type="number"
                                                placeholder="Price"
                                                min="0"
                                                step="0.01"
                                                value={newItem.price}
                                                onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) || 0 })}
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <Input
                                                placeholder="Category *"
                                                value={newItem.category}
                                                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-span-1">
                                            <Button type="button" onClick={addItem} className="w-full">
                                                <Plus className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-12 gap-2">
                                        <div className="col-span-11">
                                            <Input
                                                placeholder="Notes (optional)"
                                                value={newItem.notes}
                                                onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addItem())}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-4">
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={loading}>
                                    {loading ? <LoadingSpinner size="sm" /> : (editingList ? 'Update' : 'Create')}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Lists */}
            {loading && !(lists || []).length ? (
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : (lists || []).length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No shopping lists yet. Create your first list!</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {(lists || []).map((list) => (
                        <Card key={list._id} className={!list.isActive ? 'opacity-60' : ''}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div>
                                        <CardTitle className="flex items-center gap-2">
                                            {list.name}
                                            {list.isActive && <Badge variant="success">Active</Badge>}
                                        </CardTitle>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            {completedCount(list.items)}/{list.items.length} items completed
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button size="sm" variant="outline" onClick={() => openEditDialog(list)}>
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button size="sm" variant="destructive" onClick={() => deleteList(list._id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {Object.entries(groupByCategory(list.items)).map(([category, categoryItems]) => (
                                    <div key={category} className="space-y-2">
                                        <h3 className="font-semibold text-sm text-primary uppercase tracking-wide flex items-center gap-2">
                                            <Badge variant="outline">{category}</Badge>
                                            <span className="text-xs text-muted-foreground">({categoryItems.length} items)</span>
                                        </h3>
                                        {categoryItems.map((item, index) => {
                                            const globalIndex = list.items.indexOf(item)
                                            return (
                                                <div key={globalIndex} className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent border border-transparent hover:border-border transition-all">
                                                    <Checkbox
                                                        checked={item.isCompleted}
                                                        onCheckedChange={() => toggleItemComplete(list, globalIndex)}
                                                    />
                                                    <div className="flex-1">
                                                        <div className={`font-medium ${item.isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                                                            {item.title}
                                                        </div>
                                                        <div className="text-sm text-muted-foreground">
                                                            {item.quantity} x {formatCurrency(item.price)} = {formatCurrency(item.quantity * item.price)}
                                                        </div>
                                                        {item.notes && (
                                                            <div
                                                                className="text-xs text-blue-600 mt-1 cursor-pointer hover:underline flex items-center gap-1"
                                                                onClick={() => openNoteAsFile(item)}
                                                                title="Click to open note as file"
                                                            >
                                                                <FileText className="h-3 w-3" />
                                                                Note: {item.notes.length > 50 ? item.notes.substring(0, 50) + '...' : item.notes}
                                                            </div>
                                                        )}
                                                        {item.isCompleted && (
                                                            <Badge variant="success" className="mt-1">Done</Badge>
                                                        )}
                                                    </div>
                                                    {item.isCompleted && <Check className="h-5 w-5 text-green-500" />}
                                                </div>
                                            )
                                        })}
                                    </div>
                                ))}

                                <div className="border-t pt-3 mt-3 flex justify-between items-center">
                                    <span className="font-semibold">Total Amount:</span>
                                    <span className="text-xl font-bold text-primary">{formatCurrency(list.totalAmount)}</span>
                                </div>

                                <p className="text-xs text-muted-foreground">
                                    Created {formatDate(list.createdAt)}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
