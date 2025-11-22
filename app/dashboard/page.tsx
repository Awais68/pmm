'use client'

import { useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/authStore'
import Link from 'next/link'
import { CheckSquare, ShoppingCart, Milk, Baby, Briefcase, FileText, TrendingUp, Zap } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import gsap from 'gsap'

export default function DashboardPage() {
    const { user } = useAuthStore()
    const headerRef = useRef(null)
    const cardsRef = useRef<HTMLDivElement>(null)
    const statsRef = useRef<HTMLDivElement>(null)
    const moduleCardsRef = useRef<(HTMLDivElement | null)[]>([])

    useEffect(() => {
        // Header animation
        gsap.fromTo(headerRef.current,
            { opacity: 0, y: -40 },
            { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }
        )

        // Stats animation
        if (statsRef.current) {
            gsap.fromTo(statsRef.current.children,
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: 'back.out(1.4)', delay: 0.3 }
            )
        }

        // Module cards entrance + animated gradient background
        moduleCardsRef.current.forEach((card, index) => {
            if (!card) return

            // Initial state
            gsap.set(card, { opacity: 0, y: 60, scale: 0.9 })

            // Entrance animation
            gsap.to(card, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.8,
                ease: 'back.out(1.5)',
                delay: index * 0.12 + 0.4,
            })

            // Animated gradient background loop
            const gradient = card.querySelector('.animated-gradient')
            if (gradient) {
                gsap.to(gradient, {
                    backgroundPosition: '200% center',
                    duration: 8,
                    repeat: -1,
                    ease: 'none',
                })
            }

            // Hover glow effect
            card.addEventListener('mouseenter', () => {
                gsap.to(card, { boxShadow: '0 20px 40px rgba(0,0,0,0.2)', duration: 0.4 })
            })
            card.addEventListener('mouseleave', () => {
                gsap.to(card, { boxShadow: '0 10px 25px rgba(0,0,0,0.1)', duration: 0.4 })
            })
        })
    }, [])

    const modules = [
        { title: 'Monthly Tasks', icon: CheckSquare, href: '/dashboard/tasks', gradient: 'from-blue-400 via-cyan-500 to-teal-600', stats: 'Auto-carry & Smart Reminders' },
        { title: 'Shopping Lists', icon: ShoppingCart, href: '/dashboard/shopping', gradient: 'from-emerald-400 to-green-600', stats: 'Multi-list & Categories' },
        { title: 'Milk Records', icon: Milk, href: '/dashboard/milk', gradient: 'from-purple-500 via-pink-500 to-rose-600', stats: 'Daily Tracking + Charts' },
        { title: 'Baby Care', icon: Baby, href: '/dashboard/baby', gradient: 'from-pink-400 via-rose-400 to-red-500', stats: 'Growth, Feed, Sleep' },
        { title: 'Office Work', icon: Briefcase, href: '/dashboard/office', gradient: 'from-amber-500 to-orange-600', stats: 'Projects & Deadlines' },
        { title: 'Smart Notes', icon: FileText, href: '/dashboard/notes', gradient: 'from-indigo-500 via-purple-600 to-violet-700', stats: 'AI-Powered Structure' },
    ]

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-500 to-slate-100 p-6 lg:p-8 space-y-10 pb-24 lg:pb-8">
            {/* Welcome Header */}
            <div ref={headerRef} className="space-y-3 text-center md:text-left">
                <h1 className="text-5xl font-extrabold bg-purple-400 bg-clip-text text-transparent">
                    Welcome back, {user?.name || 'User'}! 👋
                </h1>
                <p className="text-lg text-gray-600 max-w-2xl">
                    Your all-in-one personal command center — beautifully organized, always in sync.
                </p>
                <Badge variant="secondary" className="gap-2 text-sm px-4 py-2 bg-green-100 text-green-800 border-green-300 hidden md:flex">
                    <Zap className="h-4 w-4" />
                    All Systems Online • Real-time Sync
                </Badge>
            </div>

            {/* Quick Stats */}
            <div ref={statsRef} className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard title="Pending Tasks" value="12" change="+3 today" trend="up" />
                <StatCard title="Active Lists" value="3" change="+1 new" trend="up" />
                <StatCard title dopamine="true" title="Monthly Spend" value="₹2,450" change="+12%" trend="up" />
                <StatCard title="Total Notes" value="24" change="+5 this week" trend="up" />
            </div>

            {/* Modules Grid */}
            <div>
                <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center md:text-left">Your Modules</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {modules.map((module, index) => {
                        const Icon = module.icon
                        return (
                            <Link key={module.title} href={module.href}>
                                <Card
                                    ref={el => moduleCardsRef.current[index] = el}
                                    className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg hover:shadow-2xl transition-all duration-500 h-full cursor-pointer"
                                >
                                    {/* Animated Gradient Background */}
                                    <div className={`animated-gradient absolute inset-0 opacity-20 bg-gradient-to-r ${module.gradient} bg-[length:200%_auto]`} />

                                    {/* Content */}
                                    <div className="relative z-10 p-6">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className={`p-4 rounded-2xl bg-gradient-to-br ${module.gradient} shadow-xl group-hover:scale-110 transition-transform duration-300`}>
                                                <Icon className="h-8 w-8 text-white" />
                                            </div>
                                            <CardTitle className="text-2xl font-bold text-gray-800 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 transition-all">
                                                {module.title}
                                            </CardTitle>
                                        </div>

                                        <CardDescription className="text-gray-600 text-base mb-6">
                                            {module.stats}
                                        </CardDescription>

                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-500">Click to open →</span>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-primary font-semibold group-hover:translate-x-3 transition-transform"
                                            >
                                                Enter →
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Bottom Glow Bar */}
                                    <div className={`h-1.5 bg-gradient-to-r ${module.gradient} group-hover:h-3 transition-all duration-500`} />
                                </Card>
                            </Link>
                        )
                    })}
                </div>
            </div>

            {/* Pro Features Banner */}
            <Card className="bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 border border-purple-200 shadow-xl">
                <CardContent className="p-8">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div>
                            <h3 className="text-2xl font-bold text-gray-800 mb-3">✨ You're on Pro — All Features Unlocked</h3>
                            <p className="text-gray-600">
                                Offline PWA • AI Notes • Auto-sync • Export • Dark Mode • Priority Support
                            </p>
                        </div>
                        <Badge variant="outline" className="text-lg px-6 py-3 border-2 border-purple-400 text-purple-700">
                            <TrendingUp className="h-5 w-5 mr-2" />
                            Fully Powered Up
                        </Badge>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

// Enhanced StatCard with better visibility
function StatCard({ title, value, change, trend }: { title: string; value: string; change: string; trend: 'up' | 'down' }) {
    return (
        <Card className="bg-white/80 backdrop-blur border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300">
            <CardContent className="pt-7 text-center">
                <div className="text-4xl font-extrabold text-gray-800">{value}</div>
                <p className="text-sm text-gray-600 mt-2 font-medium">{title}</p>
                <p className={`text-sm font-semibold mt-3 ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {trend === 'up' ? '↑' : '↓'} {change}
                </p>
            </CardContent>
        </Card>
    )
}