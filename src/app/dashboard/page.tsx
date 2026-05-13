"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SparklesCore } from '@/components/sections/ui/Sparkles';
import toast from "react-hot-toast";

// Component Imports
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import AccountSettings from "../AccountSettings/page";
import FaqPage from "./FaqPage";
import RecommendationsPage from "./RecommendationsPage";
import BillingPage from "./BillingPage";

// Icon Imports
import { HomeIcon, CreditCardIcon, Cog6ToothIcon, ArrowLeftIcon, ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";
import { SearchIcon } from "lucide-react";


// --- TYPE DEFINITIONS & MAPPING FUNCTIONS ---

// Update the App Interface: Added 'Expired' status
interface App {
    id: string;
    name: string;
    category: string;
    status: "Active" | "Trial" | "Expired";
}

// Define type for backend response
interface UserSubscriptionData {
    email: string;
    is_subscribed: boolean;
    plan_chosen: string | null;
    subscription_end_date: string | null;
    trial_expires_at: string | null;
}

// Function to map plan_chosen to the App structure for display
const mapSubscriptionToApp = (data: UserSubscriptionData): App[] => {
    if (data.is_subscribed && data.plan_chosen) {
        const planName = data.plan_chosen.toUpperCase();
        return [{
            id: `plan-${data.plan_chosen}`,
            name: `${planName} Plan`,
            category: 'subscription',
            status: 'Active',
        }];
    }
    
    const now = new Date();
    const trialExpiry = data.trial_expires_at ? new Date(data.trial_expires_at) : null;
    
    if (trialExpiry && now < trialExpiry) {
          return [{
            id: 'trial-plan',
            name: 'Nexa AI: Free Trial',
            category: 'trial',
            status: 'Trial',
        }];
    }
    
    return [];
};

// ----------------------------------------------------
// Existing Data and Helper Function (Bots, getGradientClasses)
// ----------------------------------------------------
const bots = [
    {
        name: "LogicBot",
        emoji: "🧠",
        color: "purple-500",
        link: "/chatbots/hardcoded",
        description: "Logical reasoning and structured queries.",
        tags: ["Logical", "Structured Query", "AI"],
        icon: "/images/realbot.png",
    },
    {
        name: "OmniQ",
        emoji: "🌐",
        color: "green-500",
        link: "/chatbots/scraping",
        description: "Loads data from URLs instantly.",
        tags: ["Web loading", "Instant Answer", "Data"],
        icon: "/images/chatbot.png",
    },
    {
        name: "NexaCareer",
        emoji: "🎓",
        color: "purple-500",
        link: "/helmcareer",
        description: "Personalized career advice based on your resume.",
        tags: ["Career", "Advice", "Resume"],
        icon: "/images/smartbot.png",
    },
    {
        name: "AuraBot",
        emoji: "🗣️",
        color: "purple-500",
        link: "/chatbots/voice",
        description: "Voice‑enabled: speak & it responds.",
        tags: ["Voice", "Speech Recognition", "Hands‑Free"],
        icon: "/images/freebot.png",
    }
];

const getGradientClasses = (color: string) => {
    switch (color) {
        case "purple-500":
            return "from-purple-500 to-purple-700";
        case "green-500":
            return "from-green-500 to-green-700";
        default:
            return "from-gray-500 to-gray-700";
    }
};
// ----------------------------------------------------


export default function Dashboard() {
    const [activeApps, setActiveApps] = useState<App[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [activeView, setActiveView] = useState("dashboard");
    const router = useRouter();

    // New state variables for modal functionality
    const [selectedApp, setSelectedApp] = useState<App | null>(null);
    const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
    const [isInstructionsModalOpen, setIsInstructionsModalOpen] = useState(false);

    // --- DATA FETCHING (C) ---
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        const fetchUserData = async () => {
            try {
                // Ensure this base URL is correct for your local/live backend
                const response = await fetch("/api/users/me", { 
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    console.error("Failed to fetch user data:", response.status);
                    router.push("/login");
                    return;
                }
                
                const data: UserSubscriptionData = await response.json();
                
                const mappedApps = mapSubscriptionToApp(data);
                
                setActiveApps(mappedApps);
                
            } catch (error) {
                console.error("API call failed:", error);
                toast.error("Failed to load user data. Please try logging in again.");
                router.push("/login"); 
            }
        };

        fetchUserData();
        
    }, [router]);
    // --- END DATA FETCHING ---


    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    // Helper function for embed code (remains the same)
    const getEmbedCode = (appId: string) => {
        return `<div id="nexa-chatbot-root"></div>
<script>
(function(){
  window.NEXA_CHATBOT = window.NEXA_CHATBOT || [];
  // Use your actual App ID here
  window.NEXA_CHATBOT.push({ appId: "1" }); 
  
  var s = document.createElement('script');
  
  // 🎯 Updated to the provided public IP and port
  s.src = "http://91.108.111.16:3000/chatbot.js"; 
  
  s.async = true;
  document.head.appendChild(s);
})();
</script>`;
    };

    const copyToClipboard = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            toast.success("Embed code copied to clipboard!");
        } catch (e) {
            console.error(e);
            toast.error("Could not copy automatically — please select and copy manually.");
        }
    };

    const openPreview = (appId: string) => {
        // Since the actual embed uses an iframe on the host site, 
        // this preview function still uses a pop-up for demonstration.
        const url = `/embedded-chat?appId=${encodeURIComponent(appId)}`;
        window.open(url, `NexaChatPreview_${appId}`, "width=420,height=640,resizable=yes");
    };

    const renderContent = () => {
        switch (activeView) {
            case "dashboard":
                return (
                    <>
                        <h1 className="text-4xl font-extrabold text-white mb-4 text-center">Your Dashboard</h1>
                        <p className="text-lg text-gray-400 mb-12 text-center font-bold">Manage your active subscriptions below.</p>
                        {activeApps.length === 0 ? (
                            <div className="text-center">
                                <p className="text-lg text-gray-400 mb-8 font-bold">You don't have any active subscriptions. Explore our apps to get started!</p>
                                <Link href="/recommendations" className="px-6 py-3 rounded-full font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 bg-gradient-to-r from-blue-500 to-purple-500 cursor-pointer">
                                    Explore Apps
                                </Link>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {activeApps.map((app) => (
                                    <div key={app.id} className="bg-gray-950/40 backdrop-blur-md p-8 rounded-3xl border border-white shadow-xl transition-all duration-300 hover:scale-105">
                                        <div className="flex items-center justify-between mb-4">
                                            <h2 className="text-2xl font-bold">{app.name}</h2>
                                            <span className={`text-sm font-semibold rounded-full px-4 py-1 ${app.status === "Active" ? "bg-green-500 text-white" : "bg-yellow-500 text-white"}`}>
                                                {app.status}
                                            </span>
                                        </div>
                                        <p className="text-gray-400 mb-6 font-bold">
                                            {app.category === "subscription" ? "Your active Nexa AI subscription plan." : "Your active free trial of Nexa AI."}
                                        </p>
                                        <div className="flex justify-between gap-4">
                                            <button
                                                onClick={() => {
                                                    setSelectedApp(app);
                                                    setIsCodeModalOpen(true);
                                                }}
                                                className="flex-1 text-center px-6 py-3 rounded-full font-bold text-gray-200 border border-white hover:bg-gray-700 transition-colors cursor-pointer"
                                            >
                                                Manage
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedApp(app);
                                                    setIsInstructionsModalOpen(true);
                                                }}
                                                className="flex-1 text-center px-6 py-3 rounded-full font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 bg-gradient-to-r from-blue-500 to-purple-500 cursor-pointer"
                                            >
                                                Instructions
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {/* 👇 Add this styled div for the separator */}
                    <div className="border-t border-gray-700 my-16"></div>
                        {/* ---------------------------------------------------- */}
                        {/* EXPLORE MORE SECTION */}
                        {/* ---------------------------------------------------- */}
                        <section className="container mx-auto px-4 mt-10 relative z-20">
    <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
        Explore More
    </h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {bots.map((bot, index) => (
            <div
                key={index}
                className={`p-8 bg-gradient-to-br from-blue-400 to-blue-500 rounded-xl border border-gray-700 shadow-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl flex flex-col items-center text-center`}
            >
                <div className="flex-grow flex flex-col items-center">
                    <div className="mb-4">
                        {bot.icon ? (
                            <img
                                src={bot.icon}
                                alt={`${bot.name} icon`}
                                className="mx-auto w-26 h-26 mb-2 rounded-full shadow-md object-cover"
                            />
                        ) : (
                            <div className="text-4xl mb-2">{bot.emoji}</div>
                        )}
                        <h3 className="text-2xl font-bold text-white">{bot.name}</h3>
                    </div>
                    <p className="text-white font-semibold mb-4 flex-grow">{bot.description}</p>
                    <div className="flex justify-center flex-wrap gap-2 mb-4">
                        {bot.tags?.map((tag, ti) => (
                            <span
                                key={ti}
                                className="bg-gray-800 text-white text-xs px-3 py-1 rounded-full"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
                <Link href={bot.link} className="w-full">
                    <button
                        className={`w-full px-6 py-3 mt-4 rounded-md font-bold cursor-pointer text-white bg-gradient-to-r ${getGradientClasses(bot.color)} transition-transform duration-200 hover:scale-105`}
                    >
                        Try Now
                    </button>
                </Link>
            </div>
        ))}
    </div>
</section>
                    </>
                );
            case "settings":
                return <AccountSettings />;
            case "faq":
                return <FaqPage />;
            case "recommendations":
                return <RecommendationsPage />;
            case "billing":
                return <BillingPage />;
            default:
                return null;
        }
    };

    return (
        <div className="flex bg-gray-900 min-h-screen">
            {/* Sidebar */}
            <aside className={`bg-gray-950/40 text-white font-bold transition-all duration-300 ${isSidebarOpen ? "w-64" : "w-20"} p-4 flex flex-col`}>
                <div className="flex justify-end mb-8">
                    <button onClick={toggleSidebar} className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors">
                        {isSidebarOpen ? <ChevronRightIcon className="h-5 w-5" /> : <ChevronLeftIcon className="h-5 w-5" />}
                    </button>
                </div>
                <nav className="flex-1">
                    <ul className="space-y-4">
                        <li>
                            <button onClick={() => setActiveView("dashboard")} className={`flex items-center p-3 rounded-lg hover:bg-gray-700 transition-colors w-full text-left ${activeView === "dashboard" ? "bg-gray-700" : ""}`}>
                                <HomeIcon className="h-6 w-6 mr-2" />
                                <span className={`whitespace-nowrap ${isSidebarOpen ? "block" : "hidden"}`}>Dashboard</span>
                            </button>
                        </li>
                        <li>
                            <button onClick={() => setActiveView("recommendations")} className={`flex items-center p-3 rounded-lg hover:bg-gray-700 transition-colors w-full text-left ${activeView === "recommendations" ? "bg-gray-700" : ""}`}>
                                <SearchIcon className="h-6 w-6 mr-2" />
                                <span className={`whitespace-nowrap ${isSidebarOpen ? "block" : "hidden"}`}>Recommendations</span>
                            </button>
                        </li>
                        <li>
                            <button onClick={() => setActiveView("billing")} className={`flex items-center p-3 rounded-lg hover:bg-gray-700 transition-colors w-full text-left ${activeView === "billing" ? "bg-gray-700" : ""}`}>
                                <CreditCardIcon className="h-6 w-6 mr-2" />
                                <span className={`whitespace-nowrap ${isSidebarOpen ? "block" : "hidden"}`}>Billing & Plans</span>
                            </button>
                        </li>
                        <li>
                            <button onClick={() => setActiveView("settings")} className={`flex items-center p-3 rounded-lg hover:bg-gray-700 transition-colors w-full text-left ${activeView === "settings" ? "bg-gray-700" : ""}`}>
                                <Cog6ToothIcon className="h-6 w-6 mr-2" />
                                <span className={`whitespace-nowrap ${isSidebarOpen ? "block" : "hidden"}`}>Settings</span>
                            </button>
                        </li>
                        <li>
                            <button onClick={() => setActiveView("faq")} className={`flex items-center p-3 rounded-lg hover:bg-gray-700 transition-colors w-full text-left ${activeView === "faq" ? "bg-gray-700" : ""}`}>
                                <QuestionMarkCircleIcon className="h-6 w-6 mr-2" />
                                <span className={`whitespace-nowrap ${isSidebarOpen ? "block" : "hidden"}`}>FAQ</span>
                            </button>
                        </li>
                    </ul>
                </nav>
            </aside>

            {/* Main Content Area */}
            <div className="relative flex-1 flex flex-col overflow-auto">
                <Navbar />
                <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
                    <SparklesCore
                        id="tsparticlesfullpage"
                        background="transparent"
                        minSize={2.0}
                        maxSize={1.5}
                        particleDensity={100}
                        className="w-[70%] h-[70%]"
                        particleColor="#FFFFFF"
                    />
                </div>
                <main className="relative flex-1 text-white py-20 px-8">
                    <div className="container mx-auto">
                        {renderContent()}
                    </div>
                </main>
                <Footer />
            </div>

            {/* Code Modal */}
            {isCodeModalOpen && selectedApp && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-gray-900 p-6 rounded-xl max-w-xl w-full">
                        <div className="flex items-start justify-between">
                            <h3 className="text-xl font-bold mb-2">Embed Code — {selectedApp.name}</h3>
                            <button onClick={() => setIsCodeModalOpen(false)} className="text-gray-400 hover:text-white cursor-pointer" aria-label="Close">
                                ✕
                            </button>
                        </div>
                        <p className="text-gray-300 mb-4">Copy this snippet and paste it into your website's HTML before the closing `&lt;/body&gt;` tag. **This will now load as a widget on your page.**</p>
                        <pre className="bg-gray-800 text-green-400 p-4 rounded-md text-sm overflow-x-auto">
                            <code>{getEmbedCode(selectedApp.id)}</code>
                        </pre>
                        <div className="mt-4 flex gap-3">
                            <button onClick={() => copyToClipboard(getEmbedCode(selectedApp.id))} className="px-4 py-2 bg-blue-600 rounded-md text-white cursor-pointer">
                                Copy Code
                            </button>
                            <button onClick={() => openPreview(selectedApp.id)} className="px-4 py-2 bg-indigo-600 rounded-md text-white cursor-pointer">
                                Preview Embed (Pop-up)
                            </button>
                        </div>
                        <p className="text-sm text-gray-400 mt-3">
                            <strong>Note:</strong> The embed code points to `91.108.111.16:3000/chatbot.js`. Ensure this URL is correct for your deployed Hostinger environment.
                        </p>
                    </div>
                </div>
            )}

            {/* Instructions Modal */}
            {isInstructionsModalOpen && selectedApp && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-gray-900 p-6 rounded-xl max-w-xl w-full">
                        <div className="flex items-start justify-between">
                            <h3 className="text-xl font-bold mb-2">Instructions — {selectedApp.name}</h3>
                            <button onClick={() => setIsInstructionsModalOpen(false)} className="text-gray-400 hover:text-white cursor-pointer" aria-label="Close">
                                ✕
                            </button>
                        </div>
                        <ol className="list-decimal list-inside text-gray-300 space-y-2">
                            <li>Open the **Manage** modal and copy the embed code.</li>
                            <li>Paste it into your website's HTML before the closing `&lt;/body&gt;` tag.</li>
                            <li>Deploy your website. Clear any CDN cache if you're using one.</li>
                            <li>The script will load a small, floating **chatbot widget** on your page, which opens when clicked.</li>
                            <li>If the widget doesn’t show, check the console for errors and confirm the script URL is reachable.</li>
                        </ol>
                    </div>
                </div>
            )}
        </div>
    );
}