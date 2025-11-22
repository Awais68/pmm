'use client'

import { useEffect, useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import LoadingSpinner from '@/components/LoadingSpinner'
import { Plus, Trash2, Edit, FileText, Pin, Sparkles, Calendar, Tag, Download } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

interface Note {
    _id: string
    title: string
    content: string
    category: 'Ideas' | 'Meetings' | 'Tasks' | 'Research' | 'Project Notes' | 'Other'
    tags: string[]
    deadline?: string
    isPinned: boolean
    aiGenerated: boolean
    aiStructure?: {
        headings: string[]
        summary: string
    }
    isDeleted?: boolean
    createdAt: string
}

export default function NotesPage() {
    const [notes, setNotes] = useState<Note[]>([])
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingNote, setEditingNote] = useState<Note | null>(null)
    const [filter, setFilter] = useState({ category: 'all', showDeleted: false })
    const [useAI, setUseAI] = useState(false)

    const { execute, loading } = useApi<Note[]>()

    const [formData, setFormData] = useState<{
        title: string
        content: string
        category: 'Ideas' | 'Meetings' | 'Tasks' | 'Research' | 'Project Notes' | 'Other'
        tags: string
        deadline: string
        isPinned: boolean
    }>({
        title: '',
        content: '',
        category: 'Other',
        tags: '',
        deadline: '',
        isPinned: false,
    })

    const fetchNotes = async () => {
        const params = new URLSearchParams()
        if (filter.category !== 'all') params.append('category', filter.category)
        if (filter.showDeleted) params.append('includeDeleted', 'true')

        const result = await execute(`/api/notes?${params.toString()}`)
        if (result) setNotes(result)
    }

    useEffect(() => {
        fetchNotes()
    }, [filter])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.title.trim()) {
            toast.error('Title is required')
            return
        }

        const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(t => t)
        const url = editingNote ? `/api/notes/${editingNote._id}` : '/api/notes'
        const method = editingNote ? 'PUT' : 'POST'

        const result = await execute(
            url,
            {
                method,
                body: JSON.stringify({
                    ...formData,
                    tags: tagsArray,
                    useAI: useAI && !editingNote, // Only use AI for new notes
                }),
            },
            { showSuccessToast: true, successMessage: editingNote ? 'Note updated!' : 'Note created!' }
        )

        if (result) {
            setIsDialogOpen(false)
            resetForm()
            fetchNotes()
        }
    }

    const deleteNote = async (id: string, permanent = false) => {
        if (permanent && !confirm('Permanently delete this note?')) return

        await execute(
            `/api/notes/${id}${permanent ? '?permanent=true' : ''}`,
            { method: 'DELETE' },
            { showSuccessToast: true, successMessage: permanent ? 'Note deleted permanently' : 'Note moved to trash' }
        )
        fetchNotes()
    }

    const togglePin = async (note: Note) => {
        await execute(
            `/api/notes/${note._id}`,
            {
                method: 'PUT',
                body: JSON.stringify({ ...note, isPinned: !note.isPinned }),
            }
        )
        fetchNotes()
    }

    const exportToPDF = (note: Note) => {
        const content = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${note.title}</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; line-height: 1.6; }
        h1 { color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px; margin-bottom: 20px; }
        .meta { color: #666; font-size: 14px; margin: 20px 0; background: #f9fafb; padding: 15px; border-radius: 8px; }
        .tags { margin: 15px 0; }
        .tag { background: #e5e7eb; padding: 4px 12px; border-radius: 4px; margin-right: 8px; display: inline-block; font-size: 13px; }
        .content { white-space: pre-wrap; margin: 20px 0; }
        .ai-summary { background: #eff6ff; padding: 15px; border-left: 4px solid #2563eb; margin: 20px 0; border-radius: 4px; }
        @media print { body { padding: 20px; } }
    </style>
</head>
<body>
    <h1>${note.title}</h1>
    <div class="meta">
        <strong>Category:</strong> ${note.category}<br/>
        <strong>Created:</strong> ${new Date(note.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        ${note.deadline ? `<br/><strong>Deadline:</strong> ${new Date(note.deadline).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}` : ''}
    </div>
    ${note.tags.length > 0 ? `
    <div class="tags">
        <strong>Tags:</strong> ${note.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
    </div>
    ` : ''}
    ${note.aiStructure ? `
    <div class="ai-summary">
        <strong>🤖 AI Summary:</strong><br/>
        ${note.aiStructure.summary}
    </div>
    ` : ''}
    <div class="content">${note.content.replace(/\n/g, '<br/>')}</div>
</body>
</html>
        `

        const blob = new Blob([content], { type: 'text/html' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${note.title.replace(/[^a-z0-9]/gi, '_')}.html`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
        toast.success('Note exported! Open the HTML file and use browser Print > Save as PDF')
    }

    const resetForm = () => {
        setFormData({
            title: '',
            content: '',
            category: 'Other',
            tags: '',
            deadline: '',
            isPinned: false,
        })
        setUseAI(false)
        setEditingNote(null)
    }

    const openEditDialog = (note: Note) => {
        setEditingNote(note)
        setFormData({
            title: note.title,
            content: note.content,
            category: note.category,
            tags: note.tags.join(', '),
            deadline: note.deadline ? note.deadline.split('T')[0] : '',
            isPinned: note.isPinned,
        })
        setIsDialogOpen(true)
    }

    const pinnedNotes = (notes || []).filter(n => n.isPinned && !n.isDeleted)
    const regularNotes = (notes || []).filter(n => !n.isPinned && !n.isDeleted)
    const deletedNotes = (notes || []).filter(n => n.isDeleted)

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Smart Notes</h1>
                    <p className="text-muted-foreground mt-1">AI-powered note-taking with structure and organization</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open: boolean) => {
                    setIsDialogOpen(open)
                    if (!open) resetForm()
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" /> New Note
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{editingNote ? 'Edit Note' : 'Create New Note'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label htmlFor="title">Title *</Label>
                                <Input
                                    id="title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="Note title"
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="content">Content *</Label>
                                <Textarea
                                    id="content"
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    placeholder="Write your note here..."
                                    rows={10}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="category">Category</Label>
                                    <Select value={formData.category} onValueChange={(value: any) => setFormData({ ...formData, category: value })}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Ideas">Ideas</SelectItem>
                                            <SelectItem value="Meetings">Meetings</SelectItem>
                                            <SelectItem value="Tasks">Tasks</SelectItem>
                                            <SelectItem value="Research">Research</SelectItem>
                                            <SelectItem value="Project Notes">Project Notes</SelectItem>
                                            <SelectItem value="Other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label htmlFor="deadline">Deadline</Label>
                                    <Input
                                        id="deadline"
                                        type="date"
                                        value={formData.deadline}
                                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="tags">Tags (comma-separated)</Label>
                                <Input
                                    id="tags"
                                    value={formData.tags}
                                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                    placeholder="work, project, important"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="pinned"
                                        checked={formData.isPinned}
                                        onCheckedChange={(checked: boolean) => setFormData({ ...formData, isPinned: checked })}
                                    />
                                    <Label htmlFor="pinned" className="cursor-pointer">Pin this note</Label>
                                </div>

                                {!editingNote && (
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="useAI"
                                            checked={useAI}
                                            onCheckedChange={(checked: boolean) => setUseAI(checked)}
                                        />
                                        <Label htmlFor="useAI" className="cursor-pointer flex items-center gap-2">
                                            <Sparkles className="h-4 w-4 text-yellow-500" />
                                            Use AI to structure this note
                                        </Label>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={loading}>
                                    {loading ? <LoadingSpinner size="sm" /> : (editingNote ? 'Update' : 'Create')}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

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
                                <SelectItem value="Ideas">Ideas</SelectItem>
                                <SelectItem value="Meetings">Meetings</SelectItem>
                                <SelectItem value="Tasks">Tasks</SelectItem>
                                <SelectItem value="Research">Research</SelectItem>
                                <SelectItem value="Project Notes">Project Notes</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="showDeleted"
                                checked={filter.showDeleted}
                                onCheckedChange={(checked: boolean) => setFilter({ ...filter, showDeleted: checked })}
                            />
                            <Label htmlFor="showDeleted" className="cursor-pointer">Show Deleted</Label>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Notes */}
            {loading && !(notes || []).length ? (
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : (notes || []).length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <FileText className="h-16 w-16 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No notes yet. Create your first note!</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-6">
                    {/* Pinned Notes */}
                    {pinnedNotes.length > 0 && !filter.showDeleted && (
                        <div>
                            <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
                                <Pin className="h-5 w-5" /> Pinned Notes
                            </h2>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {pinnedNotes.map((note) => (
                                    <Card key={note._id} className="border-primary cursor-pointer hover:shadow-md transition-shadow" onClick={() => openEditDialog(note)}>
                                        <CardHeader>
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <CardTitle className="flex items-center gap-2">
                                                        {note.title}
                                                        {note.aiGenerated && (
                                                            <Badge variant="warning" className="gap-1">
                                                                <Sparkles className="h-3 w-3" /> AI
                                                            </Badge>
                                                        )}
                                                    </CardTitle>
                                                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                                                        <Badge>{note.category}</Badge>
                                                        {note.tags.map(tag => (
                                                            <Badge key={tag} variant="outline">
                                                                <Tag className="h-3 w-3 mr-1" /> {tag}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                                    <Button size="sm" variant="ghost" onClick={() => exportToPDF(note)} title="Export as HTML/PDF">
                                                        <Download className="h-4 w-4" />
                                                    </Button>
                                                    <Button size="sm" variant="ghost" onClick={() => togglePin(note)}>
                                                        <Pin className="h-4 w-4 fill-primary" />
                                                    </Button>
                                                    <Button size="sm" variant="outline" onClick={() => openEditDialog(note)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button size="sm" variant="destructive" onClick={() => deleteNote(note._id)}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-2">
                                            <p className="text-sm text-muted-foreground line-clamp-3">{note.content}</p>

                                            {note.aiStructure && (
                                                <div className="p-3 bg-accent rounded-lg">
                                                    <p className="text-sm font-medium mb-1">AI Summary:</p>
                                                    <p className="text-sm text-muted-foreground">{note.aiStructure.summary}</p>
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                                                <span>{formatDate(note.createdAt)}</span>
                                                {note.deadline && (
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" />
                                                        Due: {formatDate(note.deadline)}
                                                    </span>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Regular Notes */}
                    {regularNotes.length > 0 && !filter.showDeleted && (
                        <div>
                            <h2 className="text-xl font-semibold mb-3">All Notes</h2>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {regularNotes.map((note) => (
                                    <Card key={note._id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => openEditDialog(note)}>
                                        <CardHeader>
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <CardTitle className="flex items-center gap-2">
                                                        {note.title}
                                                        {note.aiGenerated && (
                                                            <Badge variant="warning" className="gap-1">
                                                                <Sparkles className="h-3 w-3" /> AI
                                                            </Badge>
                                                        )}
                                                    </CardTitle>
                                                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                                                        <Badge>{note.category}</Badge>
                                                        {note.tags.map(tag => (
                                                            <Badge key={tag} variant="outline">
                                                                <Tag className="h-3 w-3 mr-1" /> {tag}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                                    <Button size="sm" variant="ghost" onClick={() => exportToPDF(note)} title="Export as HTML/PDF">
                                                        <Download className="h-4 w-4" />
                                                    </Button>
                                                    <Button size="sm" variant="ghost" onClick={() => togglePin(note)}>
                                                        <Pin className="h-4 w-4" />
                                                    </Button>
                                                    <Button size="sm" variant="outline" onClick={() => openEditDialog(note)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button size="sm" variant="destructive" onClick={() => deleteNote(note._id)}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-2">
                                            <p className="text-sm text-muted-foreground line-clamp-3">{note.content}</p>

                                            {note.aiStructure && (
                                                <div className="p-3 bg-accent rounded-lg">
                                                    <p className="text-sm font-medium mb-1">AI Summary:</p>
                                                    <p className="text-sm text-muted-foreground">{note.aiStructure.summary}</p>
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                                                <span>{formatDate(note.createdAt)}</span>
                                                {note.deadline && (
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" />
                                                        Due: {formatDate(note.deadline)}
                                                    </span>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Deleted Notes */}
                    {deletedNotes.length > 0 && filter.showDeleted && (
                        <div>
                            <h2 className="text-xl font-semibold mb-3">Trash</h2>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {deletedNotes.map((note) => (
                                    <Card key={note._id} className="opacity-60">
                                        <CardHeader>
                                            <div className="flex items-start justify-between">
                                                <CardTitle>{note.title}</CardTitle>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => deleteNote(note._id, true)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-sm text-muted-foreground line-clamp-2">{note.content}</p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
