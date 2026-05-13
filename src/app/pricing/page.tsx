// app/pricing/page.tsx
"use client";
import { useState, useEffect, useRef, ElementType } from "react";
import { useSearchParams, useRouter } from 'next/navigation'; // <-- ADD useRouter
import { motion } from "framer-motion";
import { Check, Mic, Globe2, Bot, Headphones, Zap, ArrowRight, LucideProps, ChevronDownIcon } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import { SparklesCore } from '@/components/sections/ui/Sparkles';


// ---------------------------------------------
// Type Definitions
// ---------------------------------------------
type BillingPeriod = "monthly" | "yearly";

interface Plan {
    id: string;
    name: string;
    tagline: string;
    monthly: number;
    onetime: number;
    highlight: boolean;
    features: string[];
    icon: ElementType<LucideProps>;
    cta: string;
    ctaLink: string;
}

interface PricingCardProps {
    plan: Plan;
    billing: BillingPeriod;
    isHighlighted?: boolean;
}

// ---------------------------------------------
// Pricing data (No changes here)
// ---------------------------------------------
const PLANS: Plan[] = [
    {
        id: "starter",
        name: "Starter",
        tagline: "AI-powered chatbot for dynamic Q&A.",
        monthly: 999,
        onetime: 20000,
        highlight: false,
        features: [
            "AI-powered chatbot for dynamic Q&A.",
            "Website widget integration",
            "Email support",
            "Free setup",
        ],
        icon: Bot,
        cta: "Subscribe",
        ctaLink: "/payment",
    },
    {
        id: "growth",
        name: "Growth",
        tagline: "Loading chatbot with dynamic answers",
        monthly: 3500,
        onetime: 50000,
        highlight: true,
        features: [
            "Loading (live data)",
            "Website + WhatsApp integration",
            "Admin dashboard",
            "Priority support",
        ],
        icon: Zap,
        cta: "Subscribe",
        ctaLink: "/payment",
    },
    {
        id: "pro",
        name: "Pro",
        tagline: "AI + Voice assistant for engagement",
        monthly: 6500,
        onetime: 70000,
        highlight: false,
        features: [
            "AI-powered + Voice reply",
            "Loading + Voice support",
            "API integration (CRM/ERP)",
            "24/7 support",
        ],
        icon: Mic,
        cta: "Subscribe",
        ctaLink: "/payment",
    },
];

const ENTERPRISE = {
    name: "Enterprise",
    tagline: "Tailored AI chatbots for scale & security",
    features: [
        "Custom workflows & SLAs",
        "Advanced voice & multilingual",
        "On‑prem / VPC deployment",
        "Compliance & security add‑ons",
    ],
};

// ---------------------------------------------
// Utility & Authentication
// ---------------------------------------------
const formatINR = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

/**
 * Checks if a user token exists in localStorage.
 * IMPORTANT: This only checks for the token's presence, not its validity/expiration.
 */
const isAuthenticated = (): boolean => {
    // Check for the 'token' in localStorage
    if (typeof window !== 'undefined') {
        return !!localStorage.getItem('token');
    }
    return false;
};


// ---------------------------------------------
// Feature item
// ---------------------------------------------
function Feature({ text }: { text: string }) {
    return (
        <li className="flex items-start gap-3">
            <Check className="h-5 w-5 shrink-0 text-indigo-500" />
            <span className="text-sm leading-6">{text}</span>
        </li>
    );
}

// Color mapping for plan icons
const ICON_COLORS: Record<string, string> = {
    starter: "bg-slate-100 text-slate-600 dark:bg-slate-800/60 dark:text-slate-300",
    growth: "bg-indigo-100 text-indigo-600 dark:bg-indigo-800/60 dark:text-indigo-300",
    pro: "bg-purple-100 text-purple-600 dark:bg-purple-800/60 dark:text-purple-300",
};

// ---------------------------------------------
// Pricing Card (MODIFIED)
// ---------------------------------------------
function PricingCard({
    plan,
    billing,
    isHighlighted,
}: PricingCardProps) {
    const router = useRouter(); // <-- ADDED
    const PriceIcon = plan.icon;
    const price = billing === "monthly" ? plan.monthly : plan.onetime;
    const suffix = billing === "monthly" ? "/month" : (billing === "yearly" ? "/year" : "");
    
    // Construct the full URL for the intended checkout page
    const checkoutLink = `${plan.ctaLink}?planId=${plan.id}&billingPeriod=${billing}`;

    const handleSubscribeClick = () => {
        if (isAuthenticated()) {
            // User is logged in, proceed directly to the payment/checkout page
            router.push(checkoutLink);
        } else {
            // User is NOT logged in, redirect to login with a return URL
            router.push(`/login?redirect_to=${encodeURIComponent(checkoutLink)}`);
        }
    };


    return (
        <motion.div
            layout
            whileHover={{ y: -6 }}
            className={
                "relative flex flex-col rounded-2xl border p-6 shadow-sm transition-all " +
                (isHighlighted
                    ? "border-indigo-400 bg-gradient-to-b from-indigo-50 to-white dark:from-indigo-950 dark:to-indigo-950/40"
                    : "border-zinc-200 bg-white dark:border-white dark:bg-zinc-950")
            }
        >
            {isHighlighted && (
                <span className="absolute -top-3 left-6 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white shadow">Most Popular</span>
            )}
            <div className="mb-4 flex items-center gap-3">
                <div className={`rounded-xl p-2 transition-colors ${ICON_COLORS[plan.id] || ICON_COLORS.starter}`}>
                    <PriceIcon className="h-6 w-6" />
                </div>
                <div>
                    <h3 className="text-xl font-semibold">{plan.name}</h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-300">{plan.tagline}</p>
                </div>
            </div>

            <div className="mb-6">
                <div className="flex items-end gap-1 text-3xl font-bold">
                    <span>{formatINR(price)}</span>
                    <span className="pb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{suffix}</span>
                </div>
            </div>

            <ul className="mb-6 space-y-3">
                {plan.features.map((f: string) => (
                    <Feature key={f} text={f} />
                ))}
            </ul>

            {/* CHANGED from <Link> to <button> to run custom logic */}
            <button
                onClick={handleSubscribeClick} // <-- Use the new handler
                className={
                    "group mt-auto inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm ring-1 ring-inset transition " +
                    (isHighlighted
                        ? "bg-indigo-600 text-white hover:bg-indigo-500 ring-indigo-600"
                        : "bg-white text-black hover:bg-zinc-50 ring-zinc-300 dark:bg-purple-800 dark:text-white dark:hover:bg-purple-400 dark:ring-zinc-700")
                }
            >
                {plan.cta}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
        </motion.div>
    );
}

// ---------------------------------------------
// Main Page Component (No major changes here)
// ---------------------------------------------
export default function PricingPage() {
    const [billing, setBilling] = useState<BillingPeriod>("monthly");
    const searchParams = useSearchParams();
    const highlightPlanId = searchParams.get('plan');
    const planRefs = useRef<Record<string, HTMLDivElement | null>>({});

    useEffect(() => {
        if (highlightPlanId && planRefs.current[highlightPlanId]) {
            planRefs.current[highlightPlanId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [highlightPlanId]);

    return (
        <div className="relative -py-2 min-h-screen bg-gradient-to-b from-zinc-50 to-white text-zinc-900 dark:from-zinc-950 dark:to-black dark:text-zinc-50">
            <Navbar />
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute left-1/2 top-[-20%] h-[40rem] w-[40rem] -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl" />
            </div>

            <header className="mx-auto max-w-6xl px-4 pb-16 pt-10 text-center sm:pt-24">
                <h1 className="-mt-15 mx-auto max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
                    Simple pricing for powerful <br />AI Agents
                </h1>
                <div className="mt-8 flex items-center justify-center gap-3">
    {/* Monthly Label */}
    <button
      onClick={() => setBilling("monthly")}
      className={"text-sm " + (billing === "monthly" ? "font-semibold" : "text-zinc-500")}
    >
      Monthly
    </button>

    {/* Toggle Button */}
    <button
      aria-label="Toggle billing"
      onClick={() => setBilling(billing === "monthly" ? "yearly" : "monthly")}
      className={`relative h-8 w-17 rounded-full p-1 ring-1 ring-inset ring-black/10 transition dark:ring-white/10 ${billing === "monthly" ? "bg-gray-800" : "bg-gray-400"}`}
    >
      <span
        className={
          "absolute top-1 h-6 w-6 rounded-full shadow transition-transform dark:bg-white " +
          (billing === "monthly" ? "-translate-x-8" : "translate-x-2") // Adjusted for correct yearly position
        }
      />
    </button>

    {/* Yearly Label */}
    <button
      onClick={() => setBilling("yearly")}
      className={"text-sm " + (billing === "yearly" ? "font-semibold" : "text-zinc-500")}
    >
      Yearly
    </button>
</div>
            </header>

            <main className="relative mx-auto max-w-6xl px-4 pb-24">
                <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
    <SparklesCore
        id="tsparticlesfullpage"
        background="transparent"
        minSize={2.5}
        maxSize={1.5}
        particleDensity={100}
        className="w-full h-full"
        particleColor="#FFFFFF"
    />
</div>
                <motion.div
                    layout
                    className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                    initial="hidden"
                    animate="show"
                    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
                >
                    {PLANS.map((plan) => (
                        <motion.div
                            key={plan.id}
                            variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                            ref={el => { planRefs.current[plan.id] = el as HTMLDivElement; }}
                        >
                            <PricingCard
                                plan={plan}
                                billing={billing}
                                isHighlighted={plan.id === highlightPlanId || plan.highlight}
                            />
                        </motion.div>
                    ))}
                </motion.div>

                <section className="mt-10">
                    <div className="relative overflow-hidden rounded-2xl border border-zinc-200 p-6 shadow-sm bg-gradient-to-br from-zinc-50 to-white dark:border-white dark:from-zinc-950 dark:to-zinc-900">
                        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="max-w-2xl">
                                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                                    <Globe2 className="h-4 w-4" /> Enterprise
                                </div>
                                <h3 className="text-2xl font-bold">{ENTERPRISE.name}</h3>
                                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{ENTERPRISE.tagline}</p>
                                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                                    {ENTERPRISE.features.map((f) => (
                                        <li key={f} className="flex items-start gap-2 text-sm">
                                            <Check className="mt-0.5 h-4 w-4 text-amber-600" /> {f}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="flex gap-3">
                                <a
                                    href="/contact"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-4 py-2 text-sm font-semibold text-white shadow hover:opacity-90 dark:bg-white dark:text-black"
                                >
                                    Contact sales <Headphones className="h-4 w-4" />
                                </a>
                                {/* <a
                                    href="/helmcareer"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 px-4 py-2 text-sm font-semibold shadow-sm hover:bg-purple-400 dark:border-zinc-700 dark:bg-purple-800"
                                >
                                    Subscribe <ArrowRight className="h-4 w-4" />
                                </a> */}
                            </div>
                        </div>
                    </div>
                </section>
                <section className="relative mx-auto mt-16 max-w-2xl">
    <h2 className="text-center text-3xl font-bold">Frequently Asked Questions</h2>
    <div className="mt-6 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 dark:bg-zinc-900 dark:divide-zinc-800 dark:border-zinc-800 max-h-full">
        {[
            {
                emoji: "🔄",
                q: "Can I switch between monthly and yearly plans?",
                a: "Yes. You can upgrade to a yearly license at any time (pro‑rated), or move to monthly for flexibility at the end of your term.",
            },
            {
                emoji: "📱",
                q: "Do you support WhatsApp, web, and mobile?",
                a: "Yes. All plans include a web widget. WhatsApp is available from the Growth plan and above, and mobile SDKs are available for Pro and Enterprise clients.",
            },
            {
                emoji: "🎉",
                q: "Is there a free trial?",
                a: "Yes! All our plans come with a 3-day free trial, allowing you to explore the features and see the value for yourself before committing.",
            },
            {
                emoji: "🛡️",
                q: "What about data privacy & compliance?",
                a: "We take security seriously. We follow least‑privilege access, use encrypted storage, and provide detailed audit logs. Enterprise clients can opt for VPC or on‑premise deployments for maximum control.",
            },
        ].map((item, i) => (
            <details key={i} className="group p-6 open:bg-zinc-50 dark:open:bg-zinc-950">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 py-2 text-base font-bold">
                    <div className="flex items-center gap-3">
                        <span className="text-xl">{item.emoji}</span>
                        <span>{item.q}</span>
                    </div>
                    <span className="transition group-open:rotate-180"><ChevronDownIcon></ChevronDownIcon></span>
                </summary>
                <p className="mt-2 pl-9 text-base text-zinc-600 dark:text-zinc-300">
                    {item.a}
                </p>
            </details>
        ))}
    </div>
</section>
            </main>

            <Footer />
        </div>
    );
}