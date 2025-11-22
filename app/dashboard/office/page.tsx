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
import LoadingSpinner from '@/components/LoadingSpinner'
import { Plus, Trash2, Edit, Briefcase, Tag, Calendar } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

interface OfficeTask {
    _id: string
    title: string
    description?: string
    project: string
    status: 'todo' | 'in-progress' | 'review' | 'completed'
    priority: 'low' | 'medium' | 'high'
    progress: number
    assignedTo?: string
    tags: string[]
    deadline?: string
    isDeleted?: boolean
    createdAt: string
}

export default function OfficePage() {
    const [tasks, setTasks] = useState<OfficeTask[]>([])
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingTask, setEditingTask] = useState<OfficeTask | null>(null)
    const [filter, setFilter] = useState({ project: 'all', status: 'all', showDeleted: false })

    const { execute, loading } = useApi<OfficeTask[]>()

    const [formData, setFormData] = useState<{
        title: string
        description: string
        project: string
        status: 'todo' | 'in-progress' | 'review' | 'completed'
        progress: number
        priority: 'low' | 'medium' | 'high'
        assignedTo: string
        tags: string
        deadline: string
    }>({
        title: '',
        description: '',
        project: '',
        status: 'todo',
        progress: 0,
        priority: 'medium',
        assignedTo: '',
        tags: '',
        deadline: '',
    })

    const fetchTasks = async () => {
        const params = new URLSearchParams()
        if (filter.project !== 'all') params.append('project', filter.project)
        if (filter.status !== 'all') params.append('status', filter.status)
        if (filter.showDeleted) params.append('includeDeleted', 'true')

        const result = await execute(`/api/office?${params.toString()}`)
        if (result) setTasks(result)
    }

    useEffect(() => {
        fetchTasks()
    }, [filter])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.title.trim() || !formData.project.trim()) {
            toast.error('Title and project are required')
            return
        }

        const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(t => t)
        const url = editingTask ? `/api/office/${editingTask._id}` : '/api/office'
        const method = editingTask ? 'PUT' : 'POST'

        const result = await execute(
            url,
            {
                method,
                body: JSON.stringify({ ...formData, tags: tagsArray }),
            },
            { showSuccessToast: true, successMessage: editingTask ? 'Task updated!' : 'Task created!' }
        )

        if (result) {
            setIsDialogOpen(false)
            resetForm()
            fetchTasks()
        }
    }

    const deleteTask = async (id: string, permanent = false) => {
        if (permanent && !confirm('Permanently delete this task?')) return

        await execute(
            `/api/office/${id}${permanent ? '?permanent=true' : ''}`,
            { method: 'DELETE' },
            { showSuccessToast: true, successMessage: permanent ? 'Task deleted permanently' : 'Task moved to trash' }
        )
        fetchTasks()
    }

    const updateProgress = async (task: OfficeTask, progress: number) => {
        await execute(
            `/api/office/${task._id}`,
            {
                method: 'PUT',
                body: JSON.stringify({ ...task, progress }),
            }
        )
        fetchTasks()
    }

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            project: '',
            status: 'todo',
            progress: 0,
            priority: 'medium',
            assignedTo: '',
            tags: '',
            deadline: '',
        })
        setEditingTask(null)
    }

    const openEditDialog = (task: OfficeTask) => {
        setEditingTask(task)
        setFormData({
            title: task.title,
            description: task.description || '',
            project: task.project,
            status: task.status,
            progress: task.progress,
            priority: task.priority,
            assignedTo: task.assignedTo || '',
            tags: task.tags.join(', '),
            deadline: task.deadline ? task.deadline.split('T')[0] : '',
        })
        setIsDialogOpen(true)
    }

    const projects = Array.from(new Set((tasks || []).map(t => t.project)))

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'todo': return 'secondary'
            case 'in-progress': return 'info'
            case 'review': return 'warning'
            case 'completed': return 'success'
            default: return 'default'
        }
    }

    const tasksByStatus = {
        todo: (tasks || []).filter(t => t.status === 'todo' && !t.isDeleted),
        'in-progress': (tasks || []).filter(t => t.status === 'in-progress' && !t.isDeleted),
        review: (tasks || []).filter(t => t.status === 'review' && !t.isDeleted),
        completed: (tasks || []).filter(t => t.status === 'completed' && !t.isDeleted),
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Office & Work Management</h1>
                    <p className="text-muted-foreground mt-1">Track projects, tasks, and progress</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open: boolean) => {
                    setIsDialogOpen(open)
                    if (!open) resetForm()
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" /> New Task
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{editingTask ? 'Edit Office Task' : 'Create Office Task'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label htmlFor="title">Title *</Label>
                                <Input
                                    id="title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="Task title"
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Task details..."
                                    rows={3}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="project">Project *</Label>
                                    <Input
                                        id="project"
                                        value={formData.project}
                                        onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                                        placeholder="e.g., Website Redesign"
                                        required
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="status">Status</Label>
                                    <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="todo">To Do</SelectItem>
                                            <SelectItem value="in-progress">In Progress</SelectItem>
                                            <SelectItem value="review">Review</SelectItem>
                                            <SelectItem value="completed">Completed</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="progress">Progress ({formData.progress}%)</Label>
                                    <Input
                                        id="progress"
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={formData.progress}
                                        onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
                                        className="w-full"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="assignedTo">Assigned To</Label>
                                    <Input
                                        id="assignedTo"
                                        value={formData.assignedTo}
                                        onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                                        placeholder="Team member name"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                                    <Input
                                        id="tags"
                                        value={formData.tags}
                                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                        placeholder="frontend, urgent, bug"
                                    />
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

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={loading}>
                                    {loading ? <LoadingSpinner size="sm" /> : (editingTask ? 'Update' : 'Create')}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Select value={filter.project} onValueChange={(value: string) => setFilter({ ...filter, project: value })}>
                            <SelectTrigger>
                                <SelectValue placeholder="Project" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Projects</SelectItem>
                                {projects.map(project => (
                                    <SelectItem key={project} value={project}>{project}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={filter.status} onValueChange={(value: string) => setFilter({ ...filter, status: value })}>
                            <SelectTrigger>
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="todo">To Do</SelectItem>
                                <SelectItem value="in-progress">In Progress</SelectItem>
                                <SelectItem value="review">Review</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                        </Select>

                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="showDeleted"
                                checked={filter.showDeleted}
                                onChange={(e) => setFilter({ ...filter, showDeleted: e.target.checked })}
                                className="rounded"
                            />
                            <Label htmlFor="showDeleted" className="cursor-pointer">Show Deleted</Label>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Kanban Board */}
            {loading && !(tasks || []).length ? (
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : (tasks || []).length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Briefcase className="h-16 w-16 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No office tasks yet. Create your first task!</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                    {Object.entries(tasksByStatus).map(([status, statusTasks]) => (
                        <div key={status} className="space-y-3">
                            <Card className="bg-muted">
                                <CardHeader className="p-4">
                                    <CardTitle className="text-sm flex items-center justify-between">
                                        <span className="uppercase">{status.replace('-', ' ')}</span>
                                        <Badge variant={getStatusColor(status) as any}>{statusTasks.length}</Badge>
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <div className="space-y-3">
                                {statusTasks.map((task) => (
                                    <Card key={task._id} className="hover:shadow-lg transition-shadow">
                                        <CardHeader className="p-4">
                                            <div className="space-y-2">
                                                <div className="flex items-start justify-between gap-2">
                                                    <h3 className="font-semibold text-sm">{task.title}</h3>
                                                    <div className="flex gap-1">
                                                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => openEditDialog(task)}>
                                                            <Edit className="h-3 w-3" />
                                                        </Button>
                                                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => deleteTask(task._id)}>
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1 flex-wrap">
                                                    <Badge variant="outline" className="text-xs">
                                                        <Briefcase className="h-3 w-3 mr-1" />
                                                        {task.project}
                                                    </Badge>
                                                </div>

                                                {task.description && (
                                                    <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>
                                                )}

                                                {task.tags.length > 0 && (
                                                    <div className="flex gap-1 flex-wrap">
                                                        {task.tags.map(tag => (
                                                            <Badge key={tag} variant="secondary" className="text-xs">
                                                                <Tag className="h-3 w-3 mr-1" />
                                                                {tag}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                )}

                                                {task.assignedTo && (
                                                    <p className="text-xs text-muted-foreground">Assigned: {task.assignedTo}</p>
                                                )}

                                                <div>
                                                    <div className="flex items-center justify-between text-xs mb-1">
                                                        <span className="text-muted-foreground">Progress</span>
                                                        <span className="font-medium">{task.progress}%</span>
                                                    </div>
                                                    <div className="w-full bg-secondary rounded-full h-2">
                                                        <div
                                                            className="bg-primary rounded-full h-2 transition-all"
                                                            style={{ width: `${task.progress}%` }}
                                                        />
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="100"
                                                        value={task.progress}
                                                        onChange={(e) => updateProgress(task, parseInt(e.target.value))}
                                                        className="w-full mt-2 h-1"
                                                    />
                                                </div>

                                                {task.deadline && (
                                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                        <Calendar className="h-3 w-3" />
                                                        {formatDate(task.deadline)}
                                                    </div>
                                                )}
                                            </div>
                                        </CardHeader>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
