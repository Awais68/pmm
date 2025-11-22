'use client'

import { useEffect, useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import LoadingSpinner from '@/components/LoadingSpinner'
import { Plus, Trash2, Edit, Milk, TrendingUp } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface MilkRecord {
    _id: string
    date: string
    liters: number
    ratePerLiter: number
    totalAmount: number
    category: 'buffalo' | 'cow' | 'baby'
    notes?: string
    createdAt: string
}

export default function MilkPage() {
    const [records, setRecords] = useState<MilkRecord[]>([])
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingRecord, setEditingRecord] = useState<MilkRecord | null>(null)
    const [filter, setFilter] = useState({ category: 'all', month: '' })

    const { execute, loading } = useApi<MilkRecord[]>()

    const [formData, setFormData] = useState<{
        date: string
        liters: number
        ratePerLiter: number
        category: 'buffalo' | 'cow' | 'baby'
        notes: string
    }>({
        date: new Date().toISOString().split('T')[0],
        liters: 0,
        ratePerLiter: 0,
        category: 'buffalo',
        notes: '',
    })

    const fetchRecords = async () => {
        const params = new URLSearchParams()
        if (filter.category !== 'all') params.append('category', filter.category)
        if (filter.month) params.append('month', filter.month)

        const result = await execute(`/api/milk?${params.toString()}`)
        if (result) setRecords(result)
    }

    useEffect(() => {
        fetchRecords()
    }, [filter])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (formData.liters <= 0 || formData.ratePerLiter <= 0) {
            toast.error('Liters and rate must be greater than 0')
            return
        }

        const url = editingRecord ? `/api/milk/${editingRecord._id}` : '/api/milk'
        const method = editingRecord ? 'PUT' : 'POST'

        const result = await execute(
            url,
            {
                method,
                body: JSON.stringify(formData),
            },
            { showSuccessToast: true, successMessage: editingRecord ? 'Record updated!' : 'Record created!' }
        )

        if (result) {
            setIsDialogOpen(false)
            resetForm()
            fetchRecords()
        }
    }

    const deleteRecord = async (id: string) => {
        if (!confirm('Delete this milk record?')) return
        await execute(`/api/milk/${id}`, { method: 'DELETE' }, { showSuccessToast: true })
        fetchRecords()
    }

    const resetForm = () => {
        setFormData({
            date: new Date().toISOString().split('T')[0],
            liters: 0,
            ratePerLiter: 0,
            category: 'buffalo',
            notes: '',
        })
        setEditingRecord(null)
    }

    const openEditDialog = (record: MilkRecord) => {
        setEditingRecord(record)
        setFormData({
            date: record.date.split('T')[0],
            liters: record.liters,
            ratePerLiter: record.ratePerLiter,
            category: record.category,
            notes: record.notes || '',
        })
        setIsDialogOpen(true)
    }

    const stats = {
        totalLiters: (records || []).reduce((sum, r) => sum + r.liters, 0),
        totalAmount: (records || []).reduce((sum, r) => sum + r.totalAmount, 0),
        avgPerLiter: (records || []).length > 0
            ? (records || []).reduce((sum, r) => sum + r.ratePerLiter, 0) / (records || []).length
            : 0,
    }

    const chartData = (records || [])
        .slice(-7)
        .map(r => ({
            date: new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            liters: r.liters,
            amount: r.totalAmount,
        }))

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Milk Management</h1>
                    <p className="text-muted-foreground mt-1">Track daily milk purchases and expenses</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open: boolean) => {
                    setIsDialogOpen(open)
                    if (!open) resetForm()
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" /> Add Record
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingRecord ? 'Edit Milk Record' : 'Add Milk Record'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="date">Date *</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        required
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="category">Category *</Label>
                                    <Select value={formData.category} onValueChange={(value: any) => setFormData({ ...formData, category: value })}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="buffalo">Buffalo Milk</SelectItem>
                                            <SelectItem value="cow">Cow Milk</SelectItem>
                                            <SelectItem value="baby">Baby Milk</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="liters">Liters *</Label>
                                    <Input
                                        id="liters"
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        value={formData.liters}
                                        onChange={(e) => setFormData({ ...formData, liters: parseFloat(e.target.value) || 0 })}
                                        required
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="rate">Rate per Liter *</Label>
                                    <Input
                                        id="rate"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formData.ratePerLiter}
                                        onChange={(e) => setFormData({ ...formData, ratePerLiter: parseFloat(e.target.value) || 0 })}
                                        required
                                    />
                                </div>
                            </div>

                            {formData.liters > 0 && formData.ratePerLiter > 0 && (
                                <div className="p-3 bg-accent rounded-lg">
                                    <span className="text-sm font-medium">Total Amount: </span>
                                    <span className="text-lg font-bold text-primary">
                                        {formatCurrency(formData.liters * formData.ratePerLiter)}
                                    </span>
                                </div>
                            )}

                            <div>
                                <Label htmlFor="notes">Notes</Label>
                                <Input
                                    id="notes"
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    placeholder="Optional notes..."
                                />
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={loading}>
                                    {loading ? <LoadingSpinner size="sm" /> : (editingRecord ? 'Update' : 'Create')}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Liters</p>
                                <p className="text-2xl font-bold">{stats.totalLiters.toFixed(1)}L</p>
                            </div>
                            <Milk className="h-10 w-10 text-primary" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Spent</p>
                                <p className="text-2xl font-bold">{formatCurrency(stats.totalAmount)}</p>
                            </div>
                            <TrendingUp className="h-10 w-10 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Avg Rate/Liter</p>
                                <p className="text-2xl font-bold">{formatCurrency(stats.avgPerLiter)}</p>
                            </div>
                            <TrendingUp className="h-10 w-10 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Chart */}
            {chartData.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Last 7 Days</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis yAxisId="left" />
                                <YAxis yAxisId="right" orientation="right" />
                                <Tooltip />
                                <Legend />
                                <Bar yAxisId="left" dataKey="liters" fill="#3b82f6" name="Liters" />
                                <Bar yAxisId="right" dataKey="amount" fill="#10b981" name="Amount" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            )}

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Select value={filter.category} onValueChange={(value: string) => setFilter({ ...filter, category: value })}>
                            <SelectTrigger>
                                <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                <SelectItem value="buffalo">Buffalo Milk</SelectItem>
                                <SelectItem value="cow">Cow Milk</SelectItem>
                                <SelectItem value="baby">Baby Milk</SelectItem>
                            </SelectContent>
                        </Select>

                        <Input
                            type="month"
                            value={filter.month}
                            onChange={(e) => setFilter({ ...filter, month: e.target.value })}
                            placeholder="Filter by month"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Records */}
            {loading && !(records || []).length ? (
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : (records || []).length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Milk className="h-16 w-16 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No milk records yet. Add your first record!</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {(records || []).map((record) => (
                        <Card key={record._id}>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold">{formatDate(record.date)}</span>
                                                <Badge variant={
                                                    record.category === 'buffalo' ? 'default' :
                                                        record.category === 'cow' ? 'secondary' : 'info'
                                                }>
                                                    {record.category}
                                                </Badge>
                                            </div>
                                            <div className="text-sm text-muted-foreground mt-1">
                                                {record.liters}L @ {formatCurrency(record.ratePerLiter)}/L
                                                {record.notes && <span className="ml-2">• {record.notes}</span>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <span className="text-xl font-bold text-primary">
                                            {formatCurrency(record.totalAmount)}
                                        </span>
                                        <div className="flex gap-2">
                                            <Button size="sm" variant="outline" onClick={() => openEditDialog(record)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button size="sm" variant="destructive" onClick={() => deleteRecord(record._id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
