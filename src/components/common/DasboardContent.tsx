// components/common/DashboardContent.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SparklesIcon, XCircleIcon, ChevronRightIcon } from "@heroicons/react/24/solid";

interface App {
  id: string;
  name: string;
  category: string;
  status: "Active" | "Trial";
}

const userApps: App[] = [
  { id: "1", name: "AI-Powered Chatbot", category: "chatbots", status: "Active" },
  { id: "2", name: "TaskMind.ai", category: "office-automation", status: "Active" },
  { id: "3", name: "ScrapoBot", category: "chatbots", status: "Trial" },
];

export default function Dashboard() {
  const [activeApps, setActiveApps] = useState<App[]>([]);

  useEffect(() => {
    setActiveApps(userApps);
  }, []);

  return (
    <>
      <h1 className="py-0 text-4xl font-extrabold text-white mb-4 text-center">Your Dashboard</h1>
      <p className="text-lg text-gray-400 mb-12 text-center">
        Manage your active subscriptions below.
      </p>
      {activeApps.length === 0 ? (
        <div className="text-center">
          <p className="text-lg text-gray-400 mb-8">
            You don't have any active subscriptions. Explore our apps to get started!
          </p>
          <Link href="/categories" className="px-6 py-3 rounded-full font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 bg-gradient-to-r from-blue-500 to-purple-500">
            Explore Apps
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {activeApps.map((app) => (
            <div key={app.id} className="bg-gray-800/50 backdrop-blur-md p-8 rounded-3xl border border-gray-700 shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">{app.name}</h2>
                <span className={`text-sm font-semibold rounded-full px-4 py-1 ${app.status === "Active" ? "bg-green-500/20 text-white" : "bg-yellow-500/20 text-white"}`}>
                  {app.status}
                </span>
              </div>
              <p className="text-gray-400 mb-6">
                {app.category === "chatbots"
                  ? "An AI-powered conversational agent."
                  : "An intelligent office automation tool."}
              </p>
              <div className="flex justify-between gap-4">
                <Link href={`/apps/${app.category}/${app.name}`} className="flex-1 text-center px-6 py-3 rounded-full font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 bg-gradient-to-r from-blue-500 to-purple-500">
                  Launch
                </Link>
                <button className="flex-1 text-center px-6 py-3 rounded-full font-medium text-gray-200 border border-white hover:bg-gray-700 transition-colors">
                  Manage
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}