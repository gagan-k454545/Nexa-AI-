import React from 'react';
import Link from 'next/link';
import { categoriesData } from '@/data/site-data';

export default function CategoriesOverview() {
  return (
    <section className="py-25 bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-800 dark:text-white mb-12">
          Discover Your Perfect AI Partner
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categoriesData.map(category => (
            <div 
              key={category.id} 
              className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-200 dark:border-gray-700 backdrop-blur-sm"
            >
              <div className="flex flex-col items-center">
                <category.icon className="w-16 h-16 text-blue-500 dark:text-purple-400 mb-4" />
                <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mb-2">
                  {category.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 font-extrabold">
                  {category.description}
                </p>
                <Link href={category.href} className="px-6 py-2 rounded-full font-extrabold text-white transition-transform hover:scale-105 bg-gradient-to-r from-blue-500 via-purple-600 to-teal-500">
                  View
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}