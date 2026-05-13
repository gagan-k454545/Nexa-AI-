// app/payment/page.tsx
"use client";
import { useSearchParams } from 'next/navigation';
import { Bot, Zap, Mic, CreditCard, Wallet, ArrowLeft } from "lucide-react";
import Link from 'next/link';

// 💡 NEW: Import loadStripe
import { loadStripe } from '@stripe/stripe-js';

// Load the publishable key once (client-side)
// NOTE: This uses the NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY_TEST from your .env
const stripePromise = loadStripe(
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY_TEST!
);

// ---------------------------------------------
// Razorpay Utilities
// ---------------------------------------------

// 💡 NEW: Function to load the Razorpay script dynamically
const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

// ---------------------------------------------
// Type Definitions (Copied from Pricing Page)
// ---------------------------------------------
type BillingPeriod = "monthly" | "yearly";

interface Plan {
    id: string;
    name: string;
    monthly: number;
    onetime: number;
    icon: any; // Simplified for this component
}

// ---------------------------------------------
// Pricing data (Copied from Pricing Page)
// ---------------------------------------------
const PLANS: Plan[] = [
    { id: "starter", name: "Starter", monthly: 999, onetime: 20000, icon: Bot },
    { id: "growth", name: "Growth", monthly: 3500, onetime: 50000, icon: Zap },
    { id: "pro", name: "Pro", monthly: 6500, onetime: 70000, icon: Mic },
];

const formatINR = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

// ---------------------------------------------
// Main Checkout Component
// ---------------------------------------------
export default function PaymentPage() {
    const searchParams = useSearchParams();
    const planId = searchParams.get('planId');
    const billingPeriod = searchParams.get('billingPeriod') as BillingPeriod | null;

    const selectedPlan = PLANS.find(p => p.id === planId);

    if (!selectedPlan || !billingPeriod) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
                <p className="text-xl font-semibold mb-4">Plan details not found. Please go back and select a plan.</p>
                <Link href="/pricing" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500">
                    <ArrowLeft className="h-4 w-4" /> Go to Pricing
                </Link>
            </div>
        );
    }

    const price = billingPeriod === "monthly" ? selectedPlan.monthly : selectedPlan.onetime;
    const periodLabel = billingPeriod === "monthly" ? "per month" : "one-time (yearly)";
    const PriceIcon = selectedPlan.icon;

    // 💡 UPDATED: handleCheckout function with Razorpay logic
    const handleCheckout = async (paymentMethod: 'razorpay' | 'stripe') => {
        
        // --- Razorpay Logic ---
        if (paymentMethod === 'razorpay') {
            console.log(`Attempting Razorpay checkout for ${selectedPlan.name} (${billingPeriod})...`);
            
            // 1. Load Razorpay script
            const scriptLoaded = await loadRazorpayScript();
            if (!scriptLoaded) {
                alert('Razorpay SDK failed to load. Please check your network and try again.');
                return;
            }

            try {
                // 2. Call your API Route to create the Razorpay Order
                const response = await fetch('/api/razorpay-order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        planId: selectedPlan.id,
                        billingPeriod: billingPeriod,
                    }),
                });

                const data = await response.json();

                if (!response.ok || data.error || !data.orderId) {
                    console.error('API Error:', data.error);
                    alert(`Razorpay Checkout failed: ${data.error || 'Server error creating order.'}`);
                    return;
                }

                // 3. Configure and open the Razorpay Checkout form
                const options = {
                    // Use NEXT_PUBLIC_RAZORPAY_KEY_ID
                    key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!, 
                    amount: data.amount, // Amount in paisa from server
                    currency: data.currency,
                    name: "Your Product Name",
                    description: `${selectedPlan.name} Plan - ${periodLabel}`,
                    order_id: data.orderId, // Order ID from your server
                    handler: function (response: any) {
                        // Redirect to a success page with payment details for server-side verification
                        window.location.href = `/success?payment_id=${response.razorpay_payment_id}&order_id=${response.razorpay_order_id}&signature=${response.razorpay_signature}`;
                    },
                    prefill: {
                         // You can pre-fill customer details here (e.g., from your auth context)
                    },
                    notes: {
                        planId: selectedPlan.id,
                        billingPeriod: billingPeriod,
                    },
                    theme: {
                        color: "#4f46e5" // Indigo
                    }
                };
                
                // Razorpay is globally available after script loads
                const rzp1 = new (window as any).Razorpay(options);
                
                rzp1.on('payment.failed', function (response: any){
                    console.error('Payment Failed:', response.error);
                    alert(`Payment failed: ${response.error.description}`);
                });

                rzp1.open();

            } catch (error) {
                console.error('Razorpay Checkout failed:', error);
                alert('An unexpected network error occurred during Razorpay checkout.');
            }
            return; 
        }
        // --- End Razorpay Logic ---


        // --- Existing Stripe Logic ---
        if (paymentMethod === 'stripe') {
            console.log(`Attempting Stripe checkout for ${selectedPlan.name} (${billingPeriod})...`);
            
            try {
                // 1. Call your API Route to create the Stripe Session
                const response = await fetch('/api/stripe-checkout', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        planId: selectedPlan.id,
                        billingPeriod: billingPeriod,
                    }),
                });

                const data = await response.json();

                if (!response.ok || data.error) {
                    console.error('API Error:', data.error);
                    alert(`Stripe Checkout failed: ${data.error || 'Server error creating session.'}`);
                    return;
                }
                
                // 2. Redirect to Stripe's Hosted Checkout page
                window.location.href = data.url;

            } catch (error) {
                console.error('Checkout failed:', error);
                alert('An unexpected network error occurred during Stripe checkout.');
            }
        }
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
            {/* <Header /> */}
            <div className="mx-auto max-w-lg px-4 py-16 sm:py-24">
                <h1 className="text-3xl font-bold text-center mb-10">
                    Secure Checkout
                </h1>

                <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800 mb-8">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-3">
                        <PriceIcon className="h-6 w-6 text-indigo-500" />
                        Order Summary
                    </h2>
                    <div className="flex justify-between items-center pb-2 border-b dark:border-zinc-800">
                        <span className="text-lg">{selectedPlan.name} Plan</span>
                        <span className="font-medium text-lg text-indigo-600 dark:text-indigo-400">
                            {formatINR(price)}
                        </span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                        <span className="text-sm text-zinc-500 dark:text-zinc-400">Billing:</span>
                        <span className="text-sm font-medium">{periodLabel}</span>
                    </div>
                </div>

                <h2 className="text-2xl font-bold mb-6">Choose Payment Method</h2>

                <div className="space-y-4">
                    {/* Razorpay Option */}
                    <button
                        onClick={() => handleCheckout('razorpay')}
                        className="w-full flex items-center justify-between p-4 bg-white dark:bg-zinc-900 border border-indigo-400 rounded-xl shadow-md transition hover:ring-2 ring-indigo-500"
                    >
                        <div className="flex items-center gap-4">
                            <CreditCard className="h-6 w-6 text-indigo-600" />
                            <span className="text-lg font-semibold">Pay with Razorpay</span>
                        </div>
                        <span className="text-xs font-medium text-indigo-600">India-centric</span>
                    </button>

                    {/* Stripe Option */}
                    <button
                        onClick={() => handleCheckout('stripe')}
                        className="w-full flex items-center justify-between p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-md transition hover:ring-2 ring-zinc-400"
                    >
                        <div className="flex items-center gap-4">
                            <Wallet className="h-6 w-6 text-zinc-600 dark:text-zinc-300" />
                            <span className="text-lg font-semibold">Pay with Stripe</span>
                        </div>
                        <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Global</span>
                    </button>
                </div>

                <div className="mt-8 text-center">
                    <Link href="/pricing" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1">
                        <ArrowLeft className="h-4 w-4" /> Go back to change plan
                    </Link>
                </div>
            </div>
            {/* <Footer /> */}
        </div>
    );
}