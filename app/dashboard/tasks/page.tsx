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
import { Plus, Trash2, Edit, RefreshCw, Calendar, Filter } from 'lucide-react'
import { formatDate, getTaskStatusColor, getPriorityColor } from '@/lib/utils'
import toast from 'react-hot-toast'

interface Task {
    _id: string
    title: string
    description?: string
    status: 'pending' | 'done' | 'overdue'
    priority: 'low' | 'medium' | 'high' | 'urgent'
    category?: string
    deadline?: string
    isMonthlyRepeating: boolean
    repeatDay?: number
    autoCarried?: boolean
    isDeleted?: boolean
    createdAt: string
}

export default function TasksPage() {
    const [tasks, setTasks] = useState<Task[]>([])
    const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingTask, setEditingTask] = useState<Task | null>(null)
    const [filter, setFilter] = useState({ status: 'all', category: 'all', priority: 'all' })
    const [showDeleted, setShowDeleted] = useState(false)

    const { execute, loading } = useApi<Task[]>()

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        status: 'pending' as const,
        priority: 'medium' as const,
        category: '',
        deadline: '',
        isMonthlyRepeating: false,
        repeatDay: 1,
    })

    const fetchTasks = async () => {
        const params = new URLSearchParams()
        if (showDeleted) params.append('includeDeleted', 'true')

        const result = await execute(`/api/tasks?${params.toString()}`)
        if (result) {
            setTasks(result)
            setFilteredTasks(result)
        }
    }

    useEffect(() => {
        fetchTasks()
    }, [showDeleted])

    useEffect(() => {
        let filtered = tasks || []

        if (filter.status !== 'all') {
            filtered = filtered.filter(t => t.status === filter.status)
        }
        if (filter.category !== 'all') {
            filtered = filtered.filter(t => t.category === filter.category)
        }
        if (filter.priority !== 'all') {
            filtered = filtered.filter(t => t.priority === filter.priority)
        }

        setFilteredTasks(filtered)
    }, [filter, tasks])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.title.trim()) {
            toast.error('Title is required')
            return
        }

        const url = editingTask ? `/api/tasks/${editingTask._id}` : '/api/tasks'
        const method = editingTask ? 'PUT' : 'POST'

        const result = await execute(
            url,
            {
                method,
                body: JSON.stringify(formData),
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
            `/api/tasks/${id}${permanent ? '?permanent=true' : ''}`,
            { method: 'DELETE' },
            { showSuccessToast: true, successMessage: permanent ? 'Task deleted permanently' : 'Task moved to recycle bin' }
        )
        fetchTasks()
    }

    const restoreTask = async (id: string) => {
        await execute(
            `/api/tasks/${id}/restore`,
            { method: 'PUT' },
            { showSuccessToast: true, successMessage: 'Task restored!' }
        )
        fetchTasks()
    }

    const toggleStatus = async (task: Task) => {
        const newStatus = task.status === 'done' ? 'pending' : 'done'
        await execute(
            `/api/tasks/${task._id}`,
            {
                method: 'PUT',
                body: JSON.stringify({ ...task, status: newStatus }),
            }
        )
        fetchTasks()
    }

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            status: 'pending',
            priority: 'medium',
            category: '',
            deadline: '',
            isMonthlyRepeating: false,
            repeatDay: 1,
        })
        setEditingTask(null)
    }

    const openEditDialog = (task: Task) => {
        setEditingTask(task)
        setFormData({
            title: task.title,
            description: task.description || '',
            status: task.status,
            priority: task.priority,
            category: task.category || '',
            deadline: task.deadline ? task.deadline.split('T')[0] : '',
            isMonthlyRepeating: task.isMonthlyRepeating,
            repeatDay: task.repeatDay || 1,
        })
        setIsDialogOpen(true)
    }

    const categories = Array.from(new Set((tasks || []).filter(t => t.category).map(t => t.category)))

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Monthly Tasks</h1>
                    <p className="text-muted-foreground mt-1">Manage your recurring and one-time tasks</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) resetForm()
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" /> Add Task
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{editingTask ? 'Edit Task' : 'Create New Task'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label htmlFor="title">Title *</Label>
                                <Input
                                    id="title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="Enter task title"
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Add task details..."
                                    rows={3}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="priority">Priority</Label>
                                    <Select value={formData.priority} onValueChange={(value: any) => setFormData({ ...formData, priority: value })}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">Low</SelectItem>
                                            <SelectItem value="medium">Medium</SelectItem>
                                            <SelectItem value="high">High</SelectItem>
                                            <SelectItem value="urgent">Urgent</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label htmlFor="status">Status</Label>
                                    <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="done">Done</SelectItem>
                                            <SelectItem value="overdue">Overdue</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="category">Category</Label>
                                    <Input
                                        id="category"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        placeholder="e.g., Work, Personal"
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

                            <div className="space-y-3 p-4 border rounded-lg">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="monthly"
                                        checked={formData.isMonthlyRepeating}
                                        onCheckedChange={(checked) => setFormData({ ...formData, isMonthlyRepeating: checked as boolean })}
                                    />
                                    <Label htmlFor="monthly" className="cursor-pointer">Monthly Repeating Task</Label>
                                </div>

                                {formData.isMonthlyRepeating && (
                                    <div>
                                        <Label htmlFor="repeatDay">Repeat on Day of Month</Label>
                                        <Input
                                            id="repeatDay"
                                            type="number"
                                            min="1"
                                            max="31"
                                            value={formData.repeatDay}
                                            onChange={(e) => setFormData({ ...formData, repeatDay: parseInt(e.target.value) })}
                                        />
                                    </div>
                                )}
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
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" /> Filters
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Select value={filter.status} onValueChange={(value) => setFilter({ ...filter, status: value })}>
                            <SelectTrigger>
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="done">Done</SelectItem>
                                <SelectItem value="overdue">Overdue</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={filter.priority} onValueChange={(value) => setFilter({ ...filter, priority: value })}>
                            <SelectTrigger>
                                <SelectValue placeholder="Priority" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Priority</SelectItem>
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="urgent">Urgent</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={filter.category} onValueChange={(value) => setFilter({ ...filter, category: value })}>
                            <SelectTrigger>
                                <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                {categories.map(cat => (
                                    <SelectItem key={cat} value={cat!}>{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="showDeleted"
                                checked={showDeleted}
                                onCheckedChange={(checked) => setShowDeleted(checked as boolean)}
                            />
                            <Label htmlFor="showDeleted" className="cursor-pointer">Show Deleted</Label>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Tasks List */}
            {loading && !(tasks || []).length ? (
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : (filteredTasks || []).length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Calendar className="h-16 w-16 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No tasks found. Create your first task!</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {(filteredTasks || []).map((task) => (
                        <Card key={task._id} className={`${task.isDeleted ? 'opacity-60' : ''}`}>
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-3 flex-1">
                                        <Checkbox
                                            checked={task.status === 'done'}
                                            onCheckedChange={() => toggleStatus(task)}
                                            disabled={task.isDeleted}
                                        />
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className={`text-lg font-semibold ${task.status === 'done' ? 'line-through text-muted-foreground' : ''}`}>
                                                    {task.title}
                                                </h3>
                                                <Badge variant={getTaskStatusColor(task.status) as any}>
                                                    {task.status}
                                                </Badge>
                                                <Badge variant={getPriorityColor(task.priority) as any}>
                                                    {task.priority}
                                                </Badge>
                                                {task.isMonthlyRepeating && (
                                                    <Badge variant="info">
                                                        <RefreshCw className="h-3 w-3 mr-1" />
                                                        Monthly (Day {task.repeatDay})
                                                    </Badge>
                                                )}
                                                {task.category && (
                                                    <Badge variant="outline">{task.category}</Badge>
                                                )}
                                            </div>

                                            {task.description && (
                                                <p className="text-muted-foreground">{task.description}</p>
                                            )}

                                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                {task.deadline && (
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-4 w-4" />
                                                        {formatDate(task.deadline)}
                                                    </span>
                                                )}
                                                <span>Created: {formatDate(task.createdAt)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        {task.isDeleted ? (
                                            <>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => restoreTask(task._id)}
                                                >
                                                    <RefreshCw className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => deleteTask(task._id, true)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </>
                                        ) : (
                                            <>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => openEditDialog(task)}
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => deleteTask(task._id)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </>
                                        )}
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
