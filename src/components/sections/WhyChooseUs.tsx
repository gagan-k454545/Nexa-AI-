import React from 'react';
import { whyChooseUsData } from '@/data/site-data';

export default function WhyChooseUs() {
  return (
    <section className="py-25 bg-white dark:bg-gray-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-800 dark:text-white mb-12">
          What sets us apart
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {whyChooseUsData.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div
                key={index}
                className="p-6 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 shadow-md backdrop-blur-sm"
              >
                {/* Render the icon here */}
                {IconComponent && (
                  <div className="flex justify-center items-center mb-4">
                    <IconComponent className="text-4xl text-indigo-500 dark:text-indigo-400" />
                  </div>
                )}
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="font-semibold text-gray-600 dark:text-gray-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}