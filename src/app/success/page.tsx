"use client";
import { CheckCircle, Home } from "lucide-react";
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';

// Define the Plan name mapping for display
const PLAN_NAMES: Record<string, string> = {
    'starter': 'Starter',
    'growth': 'Growth',
    'pro': 'Pro',
};

// Define the Billing period mapping for display
const BILLING_PERIODS: Record<string, string> = {
    'monthly': 'Monthly',
    'yearly': 'Yearly (One-Time)',
};

export default function SuccessPage() {
    const searchParams = useSearchParams();
    
    const [userEmail, setUserEmail] = useState("john.doe@example.com"); // Placeholder
    const [greeting, setGreeting] = useState("Congratulations, user!"); // Placeholder
    const [isLoading, setIsLoading] = useState(true); // Loading state for user data

    // Get data directly from the URL
    const planId = searchParams.get('planId') || 'Unknown';
    const billingPeriod = searchParams.get('billingPeriod') || 'Unknown';
    const sessionId = searchParams.get('session_id');

    // Mapped display values
    const displayPlanName = PLAN_NAMES[planId.toLowerCase()] || 'Your Selected Plan';
    const displayBillingPeriod = BILLING_PERIODS[billingPeriod.toLowerCase()] || billingPeriod;

    // 🔑 useEffect to fetch user details AND update subscription status
    useEffect(() => {
        const fetchUserDetailsAndUpgrade = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                console.warn("No authentication token found. Cannot update subscription.");
                setIsLoading(false);
                return;
            }

            try {
                // 1. Fetch User Details (to get email for greeting)
                const userRes = await fetch("/api/users/me", { 
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`, 
                    },
                });

                if (!userRes.ok) {
                    console.error("Failed to fetch user details. Status:", userRes.status);
                    // Continue to step 2 even if user details fetch fails, using placeholders
                } else {
                    const userData = await userRes.json();
                    const fetchedEmail = userData.email;
                    
                    // Update state with actual user details
                    setUserEmail(fetchedEmail);
                    // Create greeting from the part of the email before @
                    setGreeting(`Congratulations, ${fetchedEmail.split('@')[0]}!`); 
                }

                // 2. Call the NEW Backend endpoint to update the subscription
                console.log("Attempting to update subscription status on backend...");
                const subUpdateRes = await fetch("/api/subscription/update", {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    // Send the data from the URL to the backend
                    body: JSON.stringify({
                        planId: planId,
                        billingPeriod: billingPeriod,
                        session_id: sessionId
                    })
                });

                if (subUpdateRes.ok) {
                    console.log("Backend subscription update successful.");
                } else {
                    const errorDetail = await subUpdateRes.json();
                    console.error("Failed to update subscription status on backend. Status:", subUpdateRes.status, "Detail:", errorDetail.detail);
                }

            } catch (error) {
                console.error("Error during subscription update flow:", error);
            } finally {
                setIsLoading(false); // Finished loading regardless of success/failure
            }
        };

        // Only run the update if we have the necessary parameters
        if (planId && billingPeriod) {
            fetchUserDetailsAndUpgrade();
        } else {
            // If parameters are missing, just show the success page with placeholders
            setIsLoading(false);
        }
    }, [planId, billingPeriod, sessionId]); // Dependencies ensure this runs when URL parameters are available

    // Optional: Render a loading state
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 dark:bg-zinc-950">
                <p className="text-zinc-400">Finalizing subscription and loading user details...</p>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-xl shadow-2xl w-full max-w-md text-center border border-green-200 dark:border-green-800">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
                
                <h1 className="text-3xl font-bold mb-2">
                    {greeting}
                </h1>
                <p className="text-xl font-bold mb-4">
                    Payment Successful! 🎉
                </p>
                
                <div className="mb-6 rounded-lg bg-green-50 dark:bg-green-950 p-4 border border-green-200 dark:border-green-800">
                    <p className="text-lg font-semibold text-green-700 dark:text-green-300 mb-1">
                        {displayPlanName} Plan
                    </p>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300">
                        Billing Period: {displayBillingPeriod}
                    </p>
                </div>
                
                {/* <p className="text-zinc-600 dark:text-zinc-400 mb-6">
                    Thank you for your purchase. Your account has been upgraded, and you can now enjoy all the premium features! A receipt has been sent to **{userEmail}**.
                </p> */}
                
                <Link 
                    href="/" 
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white shadow hover:bg-indigo-500 transition duration-150 ease-in-out"
                >
                    <Home className="h-5 w-5" /> Back to Home
                </Link>
                
            </div>
        </div>
    );
}