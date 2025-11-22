'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import Link from 'next/link'
import { CheckSquare, ShoppingCart, Milk, Baby, Briefcase, FileText, Home, LogOut, Moon, Sun, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const pathname = usePathname()
    const { isAuthenticated, user, logout, updateUser } = useAuthStore()

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login')
        }
    }, [isAuthenticated, router])

    if (!isAuthenticated) {
        return null
    }

    const toggleTheme = () => {
        const newTheme = user?.theme === 'light' ? 'dark' : 'light'
        updateUser({ theme: newTheme })
        document.documentElement.classList.toggle('dark')
    }

    const handleLogout = () => {
        logout()
        router.push('/')
    }

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: Home },
        { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
        { name: 'Shopping', href: '/dashboard/shopping', icon: ShoppingCart },
        { name: 'Milk', href: '/dashboard/milk', icon: Milk },
        { name: 'Baby Care', href: '/dashboard/baby', icon: Baby },
        { name: 'Office', href: '/dashboard/office', icon: Briefcase },
        { name: 'Notes', href: '/dashboard/notes', icon: FileText },
    ]

    return (
        <div className="min-h-screen bg-background flex">
            {/* Sidebar */}
            <aside className="w-64 border-r bg-card hidden lg:block">
                <div className="p-6">
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                        PMM
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">Personal Month Manager</p>
                </div>

                <nav className="px-3 space-y-1">
                    {navigation.map((item) => {
                        const Icon = item.icon
                        const isActive = pathname === item.href
                        return (
                            <Link key={item.name} href={item.href}>
                                <div
                                    className={cn(
                                        'flex items-center gap-3 px-3 py-2 rounded-lg transition-all',
                                        isActive
                                            ? 'bg-primary text-primary-foreground shadow-md'
                                            : 'hover:bg-accent text-muted-foreground hover:text-foreground'
                                    )}
                                >
                                    <Icon className="h-5 w-5" />
                                    <span className="font-medium">{item.name}</span>
                                </div>
                            </Link>
                        )
                    })}
                </nav>
            </aside>

            {/* Navbar */}
            <div className="flex-1 flex flex-col">
                <nav className="sticky top-0 z-50 bg-card border-b px-4 lg:px-6 py-3">
                    <div className="flex items-center justify-between">
                        {/* Left: Logo (mobile only) */}
                        <div className="lg:hidden">
                            <h2 className="text-xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                                PMM
                            </h2>
                        </div>

                        {/* Center: Title (desktop only) */}
                        <div className="hidden lg:block">
                            <h1 className="text-lg font-semibold text-foreground">
                                Personal Month Manager
                            </h1>
                        </div>

                        {/* Right: Profile, Theme Toggle, Logout */}
                        <div className="flex items-center gap-2 lg:gap-3">
                            {/* Profile Info (desktop only) */}
                            <div className="hidden lg:flex items-center gap-3 mr-2">
                                <div className="text-right">
                                    <p className="text-sm font-medium leading-none">{user?.name}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>
                                </div>
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
                                    {user?.name?.charAt(0).toUpperCase() || <User className="h-5 w-5" />}
                                </div>
                            </div>

                            {/* Profile Avatar (mobile only) */}
                            <div className="lg:hidden h-8 w-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-semibold shadow-md text-sm">
                                {user?.name?.charAt(0).toUpperCase() || <User className="h-4 w-4" />}
                            </div>

                            {/* Theme Toggle */}
                            <Button variant="outline" size="sm" onClick={toggleTheme} title="Toggle theme">
                                {user?.theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                            </Button>

                            {/* Logout */}
                            <Button variant="destructive" size="sm" onClick={handleLogout} title="Logout">
                                <LogOut className="h-4 w-4" />
                                <span className="hidden lg:inline ml-2">Logout</span>
                            </Button>
                        </div>
                    </div>
                </nav>

                {/* Main Content */}
                <main className="flex-1 overflow-auto">
                    {children}
                </main>
            </div>

            {/* Mobile Bottom Nav */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t px-2 py-2 flex justify-around z-50">
                {navigation.slice(0, 5).map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href
                    return (
                        <Link key={item.name} href={item.href}>
                            <div
                                className={cn(
                                    'flex flex-col items-center gap-1 px-3 py-1 rounded-lg',
                                    isActive ? 'text-primary' : 'text-muted-foreground'
                                )}
                            >
                                <Icon className="h-5 w-5" />
                                <span className="text-xs">{item.name}</span>
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}

