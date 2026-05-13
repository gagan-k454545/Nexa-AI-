import React from 'react';
import Link from 'next/link';
import { pricingData } from '@/data/site-data';

export default function PricingTeaser() {
  return (
    <section className="py-25 bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-800 dark:text-white mb-12">
          Pricing
        </h2>
        <div className="flex flex-col md:flex-row items-center justify-center gap-8">
          
          {/* Single App */}
          <div className="p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 backdrop-blur-sm flex flex-col items-center">
            {/* Icon for Single App */}
            <div className="mb-4 text-4xl text-blue-500 dark:text-blue-400">
              <pricingData.singleApp.icon />
            </div>
            <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-teal-400 mb-2">
              Single App
            </h3>
            <p className="font-semibold text-gray-600 dark:text-gray-400 text-lg mb-4">
              Starting at {pricingData.singleApp.from}
            </p>
          </div>

          {/* Bundles */}
          <div className="p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 backdrop-blur-sm flex flex-col items-center">
            {/* Icon for Bundles */}
            <div className="mb-4 text-4xl text-purple-600 dark:text-purple-400">
              <pricingData.bundles.icon />
            </div>
            <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-teal-400 mb-2">
              Bundles
            </h3>
            <p className="font-semibold text-gray-600 dark:text-gray-400 text-lg mb-4">
              {pricingData.bundles.savings}
            </p>
          </div>

          {/* Free Trial */}
          <div className="p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 backdrop-blur-sm flex flex-col items-center">
            {/* Icon for Free Trial */}
            <div className="mb-4 text-4xl text-teal-500 dark:text-teal-400">
              <pricingData.freeTrial.icon />
            </div>
            <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-teal-400 mb-2">
              Free Trial
            </h3>
            <p className="font-semibold text-gray-600 dark:text-gray-400 text-lg mb-4">
              {pricingData.freeTrial.days}
            </p>
          </div>
          
        </div>
        <div className="mt-10">
          <Link href="/pricing" className="font-extrabold px-8 py-3 rounded-full text-white shadow-lg transition-transform hover:scale-105 bg-gradient-to-r from-blue-500 via-purple-600 to-teal-500">
            View Price
          </Link>
        </div>
      </div>
    </section>
  );
}