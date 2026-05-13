// components/dashboard/RecommendationsPage.tsx
"use client";

import { SparklesIcon, XCircleIcon, CommandLineIcon, RocketLaunchIcon } from '@heroicons/react/24/solid';

// Dummy data for recommended apps
const recommendedApps = [
    {
        name: 'Insight.ai',
        category: 'Data & Analytics',
        description: 'Get deep insights from your data with advanced AI-driven analysis.',
        icon: SparklesIcon,
        href: '/apps/data-analytics/insight-ai',
    },
    {
        name: 'CodeCraft',
        category: 'Development',
        description: 'Write cleaner, more efficient code with a powerful AI assistant.',
        icon: CommandLineIcon,
        href: '/apps/development/codecraft',
    },
    {
        name: 'MarketBoost',
        category: 'Marketing',
        description: 'Automate your marketing campaigns and generate creative content ideas.',
        icon: RocketLaunchIcon,
        href: '/apps/marketing/marketboost',
    },
];

export default function RecommendationsPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-full px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl font-extrabold text-white mt-0 mb-4 text-center">Recommended for You</h1>
            <p className="text-lg text-gray-400 mb-12 text-center max-w-2xl font-bold">
                AI-powered apps you didn't know you needed.
            </p>
            <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {recommendedApps.map((app) => {
                    const Icon = app.icon;
                    return (
                        <a key={app.name} href={app.href} className="flex flex-col items-center justify-center p-8 rounded-3xl border border-white shadow-xl transition-all duration-300 hover:scale-105 bg-gray-950/40 backdrop-blur-md">
                            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 mb-4">
                                <Icon className="h-8 w-8 text-white" />
                            </div>
                            <h2 className="text-xl font-bold text-white mb-2 text-center">{app.name}</h2>
                            <p className="text-sm text-gray-400 text-center font-bold">{app.description}</p>
                        </a>
                    );
                })}
            </div>
            <div className="mt-20 text-center">
                <h3 className="text-2xl font-bold text-white mb-4">Want to see more?</h3>
                <p className="text-md text-gray-400 mb-6 font-bold">Explore our full catalog of apps to find the perfect tool for your needs.</p>
                <a href="/categories" className="px-6 py-3 rounded-full font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 bg-gradient-to-r from-green-500 to-teal-500">
                    Explore All Apps
                </a>
            </div>
        </div>
    );
}
