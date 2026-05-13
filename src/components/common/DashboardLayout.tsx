// components/common/DashboardLayout.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  HomeIcon,
  RocketLaunchIcon,
  CreditCardIcon,
  Cog6ToothIcon,
  LifebuoyIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/solid";
import { SearchIcon } from "lucide-react";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";

// Import components for the different views
import AccountSettings from "@/app/AccountSettings/page";
import FaqPage from "@/app/dashboard/FaqPage";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";

// This is the new component for your main dashboard content
import DashboardContent from "@/components/common/DasboardContent";

// Define the sidebar items and their corresponding components
const sidebarItems = [
  { name: "Dashboard", href: "dashboard", icon: HomeIcon, component: DashboardContent },
  { name: "Recommendations", href: "recommendations", icon: SearchIcon, component: null }, // Create this component later
  { name: "Billing & Plans", href: "billing", icon: CreditCardIcon, component: null }, // Create this component later
  { name: "Settings", href: "settings", icon: Cog6ToothIcon, component: AccountSettings },
  { name: "FAQ", href: "faq", icon: QuestionMarkCircleIcon, component: FaqPage },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Initialize activeView based on the URL path
  const initialPath = pathname.split("/").pop();
  const [activeView, setActiveView] = useState(initialPath || "dashboard");

  // Authentication check
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    }
  }, [router]);

  // Renders the correct content based on the activeView state
  const renderContent = () => {
    const selectedItem = sidebarItems.find((item) => item.href === activeView);

    if (selectedItem?.component) {
      const ComponentToRender = selectedItem.component;
      return <ComponentToRender />;
    } else {
      // If no specific component is found, render the wrapped page content
      return children;
    }
  };

  return (
    <div className="flex bg-gray-900 min-h-screen">
      {/* Sidebar */}
      <aside
        className={`bg-gray-800 text-white transition-all duration-300 ${
          collapsed ? "w-20" : "w-64"
        } p-4 flex flex-col`}
      >
        <div className="flex justify-end mb-8">
          <button onClick={() => setCollapsed(!collapsed)} className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors">
            {collapsed ? <ArrowRightIcon className="h-5 w-5" /> : <ArrowLeftIcon className="h-5 w-5" />}
          </button>
        </div>
        <nav className="flex-1">
          <ul className="space-y-4">
            {sidebarItems.map((item) => {
              const isActive = activeView === item.href;
              return (
                <li key={item.name}>
                  <button
                    onClick={() => setActiveView(item.href)}
                    className={`flex items-center p-3 rounded-lg hover:bg-gray-700 transition-colors w-full text-left ${isActive ? "bg-gray-700" : ""}`}
                  >
                    <item.icon className="h-6 w-6 mr-3" />
                    <span className={`whitespace-nowrap ${collapsed ? "hidden" : "block"}`}>{item.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-auto">
        <Navbar />
        <main className="flex-1 text-white py-20 px-8">
          <div className="container mx-auto">
            {renderContent()}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}