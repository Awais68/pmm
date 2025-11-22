'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';

export default function HomePage() {
    const router = useRouter();
    const { isAuthenticated } = useAuthStore();

    useEffect(() => {
        if (isAuthenticated) {
            router.push('/dashboard');
        }
    }, [isAuthenticated, router]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-silver-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
            <div className="container mx-auto px-4 py-16">
                <div className="max-w-6xl mx-auto">
                    {/* Hero Section */}
                    <div className="text-center mb-16 animate-fade-in">
                        <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            Personal Month Manager
                        </h1>
                        <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8">
                            Your all-in-one solution for managing tasks, shopping, baby care, and office work
                        </p>
                        <div className="flex gap-4 justify-center">
                            <Link
                                href="/login"
                                className="px-8 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg"
                            >
                                Get Started
                            </Link>
                            <Link
                                href="/register"
                                className="px-8 py-4 bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 rounded-lg font-semibold border-2 border-blue-600 hover:bg-blue-50 dark:hover:bg-gray-700 transition-all transform hover:scale-105 shadow-lg"
                            >
                                Sign Up
                            </Link>
                        </div>
                    </div>

                    {/* Features Grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                        <FeatureCard
                            icon="📋"
                            title="Monthly Tasks"
                            description="Auto-repeating tasks, smart carry-over, and priority management"
                        />
                        <FeatureCard
                            icon="🛒"
                            title="Shopping Manager"
                            description="Multi-list support with auto-total calculator and history"
                        />
                        <FeatureCard
                            icon="🥛"
                            title="Milk Management"
                            description="Daily records, monthly totals, and visual graphs"
                        />
                        <FeatureCard
                            icon="👶"
                            title="Baby Care"
                            description="Track feeding, sleep, diapers, vaccinations, and growth"
                        />
                        <FeatureCard
                            icon="💼"
                            title="Office Productivity"
                            description="AI-powered notes and project task management"
                        />
                        <FeatureCard
                            icon="📱"
                            title="PWA Support"
                            description="Works offline with automatic data sync"
                        />
                    </div>

                    {/* Key Features */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl">
                        <h2 className="text-3xl font-bold mb-6 text-center">Key Features</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            <Feature text="🌙 Beautiful dark mode" />
                            <Feature text="📊 Interactive dashboards" />
                            <Feature text="🔔 Smart notifications" />
                            <Feature text="📈 Progress tracking" />
                            <Feature text="💾 Auto-save & sync" />
                            <Feature text="📤 Export to PDF/CSV" />
                            <Feature text="🤖 AI-assisted notes" />
                            <Feature text="♻️ Recycle bin" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 animate-slide-up">
            <div className="text-4xl mb-4">{icon}</div>
            <h3 className="text-xl font-bold mb-2">{title}</h3>
            <p className="text-gray-600 dark:text-gray-300">{description}</p>
        </div>
    );
}

function Feature({ text }: { text: string }) {
    return (
        <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
            <span className="text-gray-700 dark:text-gray-300">{text}</span>
        </div>
    );
}
