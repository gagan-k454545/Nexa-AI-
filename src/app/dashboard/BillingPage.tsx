// components/dashboard/BillingPage.tsx
"use client";

import { CreditCardIcon, CircleStackIcon, Cog6ToothIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/solid';

// Dummy data for billing
const currentPlan = {
    name: "Growth Plan",
    price: 3500,
    features: [
        'OmniQ Chatbot',
        'Website + WhatsApp integration',
        'Admin dashboard',
        'Priority support',
    ],
    nextBillingDate: 'October 25, 2026',
};

const paymentHistory = [
    { date: 'Sep 25, 2023', description: 'Growth Plan subscription', amount: 3500, status: 'Paid', invoiceId: 'INV-001' },
    { date: 'Aug 25, 2024', description: 'Growth Plan subscription', amount: 3500, status: 'Paid', invoiceId: 'INV-002' },
    { date: 'Jul 25, 2025', description: 'Growth Plan subscription', amount: 3500, status: 'Paid', invoiceId: 'INV-003' },
];

const formatINR = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function BillingPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-full mt-0  px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl font-extrabold text-white mb-4 text-center">Billing & Plans</h1>
            <p className="text-lg text-gray-400 mb-12 text-center max-w-2xl font-bold">
                View your payment history. Upgrade your plans.
            </p>

            <div className="w-full max-w-4xl space-y-8">
                {/* Current Plan Section */}
                <div className="bg-gray-950/40 backdrop-blur-md p-8 rounded-3xl border border-white shadow-xl">
                    <div className="flex items-center gap-4 mb-6">
                        <CreditCardIcon className="h-8 w-8 text-blue-400" />
                        <h2 className="text-2xl font-bold text-white">Your Current Plan</h2>
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                        <div>
                            <p className="text-xl font-semibold text-white mb-1">{currentPlan.name}</p>
                            <p className="text-sm text-gray-400">Next billing date: <span className="font-semibold text-white">{currentPlan.nextBillingDate}</span></p>
                        </div>
                        <div className="mt-4 md:mt-0 text-right">
                            <p className="text-3xl font-bold text-white mb-1">{formatINR(currentPlan.price)}<span className="text-lg text-gray-400">/month</span></p>
                            <a href="/pricing" className="text-sm text-blue-400 hover:underline">Upgrade your plan</a>
                        </div>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 mt-6 gap-2 text-gray-400">
                        {currentPlan.features.map((feature, index) => (
                            <li key={index} className="flex items-center gap-2 text-sm">
                                <span className="h-4 w-4 text-green-400">✓</span> {feature}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Payment History Section */}
                <div className="bg-gray-950/40 backdrop-blur-md p-8 rounded-3xl border border-white shadow-xl">
                    <div className="flex items-center gap-4 mb-6">
                        <ClipboardDocumentListIcon className="h-8 w-8 text-purple-400" />
                        <h2 className="text-2xl font-bold text-white">Payment History</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead>
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Description</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Invoice</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {paymentHistory.map((payment, index) => (
                                    <tr key={index}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{payment.date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{payment.description}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{formatINR(payment.amount)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-500/20 text-white">
                                                {payment.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <a href="#" className="text-indigo-400 hover:underline">View</a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
