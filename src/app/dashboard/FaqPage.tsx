// src/app/dashboard/FaqPage.tsx
import React from 'react';
import { Disclosure } from '@headlessui/react';
import { ChevronDownIcon } from '@heroicons/react/20/solid'; // ChevronUpIcon is not needed

const faqs = [
    {
        question: "How do I access my subscribed apps?",
        answer: "You can find and launch all your active and trial applications directly from your main Dashboard. Simply click the 'Launch' button next to the app's name.",
    },
    {
        question: "What is the difference between an 'Active' and 'Trial' app?",
        answer: "An 'Active' app has a paid, ongoing subscription. A 'Trial' app is a temporary, free subscription that will expire after a set period. You'll need to subscribe to continue using a Trial app after the period ends.",
    },
    {
        question: "How can I manage my subscription or plan?",
        answer: "Navigate to the 'Billing & Plans' section from the sidebar. Here, you can view your current plan, check your billing history, and manage or cancel your subscription.",
    },
    {
        question: "How do I update my account information?",
        answer: "To change your personal information like your email or password, go to the 'Settings' section in the sidebar. You'll find options to update your account details there.",
    },
    {
        question: "What should I do if my payment fails?",
        answer: "First, check your payment details in the 'Billing & Plans' section to ensure your card information is correct. If the issue persists, please contact our support team for assistance.",
    },
];

export default function FaqPage() {
    return (
        <div className="w-full">
            <h1 className="text-4xl font-extrabold text-white mb-4 text-center">🤔 Frequently Asked Questions</h1>
            <p className="text-lg text-gray-400 mb-12 text-center font-bold">Got questions? We've answers.</p>

            <div className="mx-auto max-w-2xl rounded-2xl bg-gray-800 p-6 shadow-xl backdrop-blur-md">
                {faqs.map((faq, index) => (
                    // Add a margin-top to create a gap between items
                    <Disclosure key={index} as="div" className={`mt-4 ${index > 0 ? 'border-t border-gray-700 pt-4' : ''}`}>
                        {({ open }) => (
                            <>
                                <Disclosure.Button className="flex items-center w-[95%] mx-auto justify-between rounded-lg bg-gray-700 px-4 py-6 text-left text-base font-bold text-white hover:bg-gray-600 focus:outline-none focus-visible:ring focus-visible:ring-gray-500/75">
                                    <span>{faq.question}</span>
                                    <ChevronDownIcon className={`${open ? 'rotate-180 transform' : ''} h-5 w-5 text-gray-400 font-bold transition-transform duration-200`} />
                                </Disclosure.Button>
                                <Disclosure.Panel className="px-4 pt-4 pb-4 text-base text-gray-300">
                                    {faq.answer}
                                </Disclosure.Panel>
                            </>
                        )}
                    </Disclosure>
                ))}
            </div>
        </div>
    );
}