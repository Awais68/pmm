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
import { Plus, Trash2, Baby, Pill, Stethoscope, Activity, Calendar } from 'lucide-react'
import { formatDate, formatTime } from '@/lib/utils'
import toast from 'react-hot-toast'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface BabyCare {
    _id: string
    babyName: string
    gender: 'male' | 'female' | 'other'
    dateOfBirth: string
    diaperLogs: Array<{ timestamp: string; type: string; notes?: string }>
    feedingLogs: Array<{ timestamp: string; type: string; amount: string; notes?: string }>
    sleepLogs: Array<{ startTime: string; endTime: string; duration: number }>
    vaccinations: Array<{ name: string; date: string; nextDueDate?: string; notes?: string }>
    medicines: Array<{ name: string; dosage: string; frequency: string; startDate: string; endDate?: string; reminderTime?: string }>
    doctorVisits: Array<{ date: string; doctor: string; reason: string; diagnosis?: string; prescription?: string; nextVisit?: string }>
    growthRecords: Array<{ date: string; weight: number; height: number; headCircumference?: number }>
    createdAt: string
}

export default function BabyCarePage() {
    const [profiles, setProfiles] = useState<BabyCare[]>([])
    const [selectedProfile, setSelectedProfile] = useState<BabyCare | null>(null)
    const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false)
    const [isLogDialogOpen, setIsLogDialogOpen] = useState(false)
    const [logType, setLogType] = useState<string>('')

    const { execute, loading } = useApi<BabyCare[]>()

    const [profileForm, setProfileForm] = useState({
        babyName: '',
        gender: 'male' as 'male' | 'female' | 'other',
        dateOfBirth: '',
    })

    const [logForm, setLogForm] = useState<any>({})

    const fetchProfiles = async () => {
        const result = await execute('/api/baby')
        if (result) {
            setProfiles(result)
            if ((result || []).length > 0 && !selectedProfile) {
                setSelectedProfile(result[0])
            }
        }
    }

    useEffect(() => {
        fetchProfiles()
    }, [])

    const createProfile = async (e: React.FormEvent) => {
        e.preventDefault()
        const result = await execute(
            '/api/baby',
            { method: 'POST', body: JSON.stringify(profileForm) },
            { showSuccessToast: true, successMessage: 'Baby profile created!' }
        )
        if (result) {
            setIsProfileDialogOpen(false)
            setProfileForm({ babyName: '', gender: 'male', dateOfBirth: '' })
            fetchProfiles()
        }
    }

    const deleteProfile = async (id: string) => {
        if (!confirm('Delete this baby profile?')) return
        await execute(`/api/baby/${id}`, { method: 'DELETE' }, { showSuccessToast: true })
        setSelectedProfile(null)
        fetchProfiles()
    }

    const addLog = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedProfile) return

        const result = await execute(
            `/api/baby/${selectedProfile._id}/${logType}`,
            { method: 'POST', body: JSON.stringify(logForm) },
            { showSuccessToast: true, successMessage: 'Log added!' }
        )

        if (result) {
            setIsLogDialogOpen(false)
            setLogForm({})
            fetchProfiles()
        }
    }

    const openLogDialog = (type: string) => {
        setLogType(type)
        setLogForm(getDefaultLogForm(type))
        setIsLogDialogOpen(true)
    }

    const getDefaultLogForm = (type: string) => {
        const now = new Date().toISOString().split('T')
        switch (type) {
            case 'diaper':
                return { timestamp: `${now[0]}T${now[1].substring(0, 5)}`, type: 'wet', notes: '' }
            case 'feeding':
                return { timestamp: `${now[0]}T${now[1].substring(0, 5)}`, type: 'breast', amount: '', notes: '' }
            case 'sleep':
                return { startTime: `${now[0]}T${now[1].substring(0, 5)}`, endTime: '', duration: 0 }
            case 'vaccination':
                return { name: '', date: now[0], nextDueDate: '', notes: '' }
            case 'medicine':
                return { name: '', dosage: '', frequency: 'daily', startDate: now[0], endDate: '', reminderTime: '' }
            case 'doctor':
                return { date: now[0], doctor: '', reason: '', diagnosis: '', prescription: '', nextVisit: '' }
            case 'growth':
                return { date: now[0], weight: 0, height: 0, headCircumference: 0 }
            default:
                return {}
        }
    }

    const getAge = (dob: string) => {
        const birth = new Date(dob)
        const now = new Date()
        const months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth()
        if (months < 12) return `${months} months`
        const years = Math.floor(months / 12)
        const remainingMonths = months % 12
        return `${years}y ${remainingMonths}m`
    }

    const growthChartData = selectedProfile?.growthRecords
        .slice(-10)
        .map(r => ({
            date: new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            weight: r.weight,
            height: r.height,
        })) || []

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Baby Care</h1>
                    <p className="text-muted-foreground mt-1">Track your baby's health, growth, and daily activities</p>
                </div>
                <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" /> Add Baby Profile
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create Baby Profile</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={createProfile} className="space-y-4">
                            <div>
                                <Label htmlFor="babyName">Baby's Name *</Label>
                                <Input
                                    id="babyName"
                                    value={profileForm.babyName}
                                    onChange={(e) => setProfileForm({ ...profileForm, babyName: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="gender">Gender *</Label>
                                <Select
                                    value={profileForm.gender}
                                    onValueChange={(value: 'male' | 'female' | 'other') => setProfileForm({ ...profileForm, gender: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="male">Male</SelectItem>
                                        <SelectItem value="female">Female</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                                <Input
                                    id="dateOfBirth"
                                    type="date"
                                    value={profileForm.dateOfBirth}
                                    onChange={(e) => setProfileForm({ ...profileForm, dateOfBirth: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setIsProfileDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={loading}>
                                    {loading ? <LoadingSpinner size="sm" /> : 'Create'}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Profile Selector */}
            {(profiles || []).length > 0 && (
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                            <Label>Select Baby:</Label>
                            <Select
                                value={selectedProfile?._id}
                                onValueChange={(id: string) => setSelectedProfile(profiles.find(p => p._id === id) || null)}
                            >
                                <SelectTrigger className="w-64">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {(profiles || []).map(profile => (
                                        <SelectItem key={profile._id} value={profile._id}>
                                            {profile.babyName} - {profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)} ({getAge(profile.dateOfBirth)})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {selectedProfile && (
                                <Button size="sm" variant="destructive" onClick={() => deleteProfile(selectedProfile._id)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            {!selectedProfile ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Baby className="h-16 w-16 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Create a baby profile to start tracking!</p>
                    </CardContent>
                </Card>
            ) : (
                <>
                    {/* Quick Actions */}
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                        <Button onClick={() => openLogDialog('diaper')} variant="outline" className="h-20 flex-col gap-2">
                            <Baby className="h-6 w-6" />
                            <span>Diaper</span>
                        </Button>
                        <Button onClick={() => openLogDialog('feeding')} variant="outline" className="h-20 flex-col gap-2">
                            <Activity className="h-6 w-6" />
                            <span>Feeding</span>
                        </Button>
                        <Button onClick={() => openLogDialog('sleep')} variant="outline" className="h-20 flex-col gap-2">
                            <Calendar className="h-6 w-6" />
                            <span>Sleep</span>
                        </Button>
                        <Button onClick={() => openLogDialog('vaccination')} variant="outline" className="h-20 flex-col gap-2">
                            <Pill className="h-6 w-6" />
                            <span>Vaccine</span>
                        </Button>
                        <Button onClick={() => openLogDialog('medicine')} variant="outline" className="h-20 flex-col gap-2">
                            <Pill className="h-6 w-6" />
                            <span>Medicine</span>
                        </Button>
                        <Button onClick={() => openLogDialog('doctor')} variant="outline" className="h-20 flex-col gap-2">
                            <Stethoscope className="h-6 w-6" />
                            <span>Doctor</span>
                        </Button>
                        <Button onClick={() => openLogDialog('growth')} variant="outline" className="h-20 flex-col gap-2">
                            <Activity className="h-6 w-6" />
                            <span>Growth</span>
                        </Button>
                    </div>

                    {/* Growth Chart */}
                    {growthChartData.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Growth Tracking</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={growthChartData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis yAxisId="left" label={{ value: 'Weight (kg)', angle: -90, position: 'insideLeft' }} />
                                        <YAxis yAxisId="right" orientation="right" label={{ value: 'Height (cm)', angle: 90, position: 'insideRight' }} />
                                        <Tooltip />
                                        <Legend />
                                        <Line yAxisId="left" type="monotone" dataKey="weight" stroke="#3b82f6" name="Weight" />
                                        <Line yAxisId="right" type="monotone" dataKey="height" stroke="#10b981" name="Height" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}

                    {/* Recent Logs */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Diaper Logs */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Baby className="h-5 w-5" /> Recent Diapers
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 max-h-64 overflow-y-auto">
                                {(selectedProfile?.diaperLogs || []).slice(-5).reverse().map((log, i) => (
                                    <div key={i} className="flex justify-between items-center p-2 border rounded">
                                        <div>
                                            <Badge>{log.type}</Badge>
                                            {log.notes && <span className="text-sm text-muted-foreground ml-2">{log.notes}</span>}
                                        </div>
                                        <span className="text-sm text-muted-foreground">{formatTime(log.timestamp)}</span>
                                    </div>
                                ))}
                                {(selectedProfile?.diaperLogs || []).length === 0 && (
                                    <p className="text-sm text-muted-foreground text-center py-4">No diaper logs yet</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Feeding Logs */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-5 w-5" /> Recent Feedings
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 max-h-64 overflow-y-auto">
                                {(selectedProfile?.feedingLogs || []).slice(-5).reverse().map((log, i) => (
                                    <div key={i} className="flex justify-between items-center p-2 border rounded">
                                        <div>
                                            <Badge>{log.type}</Badge>
                                            <span className="text-sm ml-2">{log.amount}</span>
                                        </div>
                                        <span className="text-sm text-muted-foreground">{formatTime(log.timestamp)}</span>
                                    </div>
                                ))}
                                {(selectedProfile?.feedingLogs || []).length === 0 && (
                                    <p className="text-sm text-muted-foreground text-center py-4">No feeding logs yet</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Vaccinations */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Pill className="h-5 w-5" /> Vaccinations
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 max-h-64 overflow-y-auto">
                                {(selectedProfile?.vaccinations || []).map((vac, i) => (
                                    <div key={i} className="p-3 border rounded">
                                        <div className="font-semibold">{vac.name}</div>
                                        <div className="text-sm text-muted-foreground">
                                            Given: {formatDate(vac.date)}
                                            {vac.nextDueDate && ` • Next: ${formatDate(vac.nextDueDate)}`}
                                        </div>
                                        {vac.notes && <div className="text-sm mt-1">{vac.notes}</div>}
                                    </div>
                                ))}
                                {(selectedProfile?.vaccinations || []).length === 0 && (
                                    <p className="text-sm text-muted-foreground text-center py-4">No vaccinations recorded</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Doctor Visits */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Stethoscope className="h-5 w-5" /> Doctor Visits
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 max-h-64 overflow-y-auto">
                                {(selectedProfile?.doctorVisits || []).map((visit, i) => (
                                    <div key={i} className="p-3 border rounded">
                                        <div className="font-semibold">{visit.doctor}</div>
                                        <div className="text-sm text-muted-foreground">
                                            {formatDate(visit.date)} • {visit.reason}
                                        </div>
                                        {visit.diagnosis && <div className="text-sm mt-1">Diagnosis: {visit.diagnosis}</div>}
                                    </div>
                                ))}
                                {(selectedProfile?.doctorVisits || []).length === 0 && (
                                    <p className="text-sm text-muted-foreground text-center py-4">No doctor visits recorded</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </>
            )}

            {/* Add Log Dialog */}
            <Dialog open={isLogDialogOpen} onOpenChange={setIsLogDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add {logType.charAt(0).toUpperCase() + logType.slice(1)} Log</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={addLog} className="space-y-4">
                        {logType === 'diaper' && (
                            <>
                                <div>
                                    <Label>Timestamp</Label>
                                    <Input
                                        type="datetime-local"
                                        value={logForm.timestamp}
                                        onChange={(e) => setLogForm({ ...logForm, timestamp: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>Type</Label>
                                    <Select value={logForm.type} onValueChange={(value: string) => setLogForm({ ...logForm, type: value })}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="wet">Wet</SelectItem>
                                            <SelectItem value="dirty">Dirty</SelectItem>
                                            <SelectItem value="both">Both</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Notes</Label>
                                    <Input value={logForm.notes} onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })} />
                                </div>
                            </>
                        )}

                        {logType === 'feeding' && (
                            <>
                                <div>
                                    <Label>Timestamp</Label>
                                    <Input
                                        type="datetime-local"
                                        value={logForm.timestamp}
                                        onChange={(e) => setLogForm({ ...logForm, timestamp: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>Type</Label>
                                    <Select value={logForm.type} onValueChange={(value: string) => setLogForm({ ...logForm, type: value })}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="breast">Breast</SelectItem>
                                            <SelectItem value="bottle">Bottle</SelectItem>
                                            <SelectItem value="solid">Solid</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Amount</Label>
                                    <Input
                                        value={logForm.amount}
                                        onChange={(e) => setLogForm({ ...logForm, amount: e.target.value })}
                                        placeholder="e.g., 120ml, 15 minutes, 1 bowl"
                                        required
                                    />
                                </div>
                            </>
                        )}

                        {logType === 'growth' && (
                            <>
                                <div>
                                    <Label>Date</Label>
                                    <Input
                                        type="date"
                                        value={logForm.date}
                                        onChange={(e) => setLogForm({ ...logForm, date: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <Label>Weight (kg)</Label>
                                        <Input
                                            type="number"
                                            step="0.1"
                                            value={logForm.weight}
                                            onChange={(e) => setLogForm({ ...logForm, weight: parseFloat(e.target.value) })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label>Height (cm)</Label>
                                        <Input
                                            type="number"
                                            step="0.1"
                                            value={logForm.height}
                                            onChange={(e) => setLogForm({ ...logForm, height: parseFloat(e.target.value) })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label>Head (cm)</Label>
                                        <Input
                                            type="number"
                                            step="0.1"
                                            value={logForm.headCircumference}
                                            onChange={(e) => setLogForm({ ...logForm, headCircumference: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {logType === 'vaccination' && (
                            <>
                                <div>
                                    <Label>Vaccine Name</Label>
                                    <Input
                                        value={logForm.name}
                                        onChange={(e) => setLogForm({ ...logForm, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>Date Given</Label>
                                        <Input
                                            type="date"
                                            value={logForm.date}
                                            onChange={(e) => setLogForm({ ...logForm, date: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label>Next Due Date</Label>
                                        <Input
                                            type="date"
                                            value={logForm.nextDueDate}
                                            onChange={(e) => setLogForm({ ...logForm, nextDueDate: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <Label>Notes</Label>
                                    <Textarea
                                        value={logForm.notes}
                                        onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })}
                                    />
                                </div>
                            </>
                        )}

                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setIsLogDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading}>
                                {loading ? <LoadingSpinner size="sm" /> : 'Add Log'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
