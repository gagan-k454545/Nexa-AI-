import { use } from 'react';
import { notFound } from 'next/navigation';
import { allApps, App } from '@/data/apps/apps-data';
import Link from 'next/link';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import { ChatBubbleLeftRightIcon, BuildingOffice2Icon } from '@heroicons/react/24/solid';
import { SparklesCore } from '@/components/sections/ui/Sparkles';

// Define the type for the URL parameters
interface CategoryPageProps {
  params: Promise<{ categorySlug: 'chatbots' | 'office-automation' }>;
}

// Function to generate static paths for pre-rendering
export async function generateStaticParams() {
  return [
    { categorySlug: 'chatbots' },
    { categorySlug: 'office-automation' }
  ];
}

export default function CategoryPage({ params }: CategoryPageProps) {
  const { categorySlug } = use(params);

  // Find apps that match the current category slug
  const appsForCategory: App[] = allApps.filter(app => app.category === categorySlug);

  // Define page titles and content based on the slug
  const pageTitle = categorySlug === 'chatbots' ? 'AI Powered Chatbots' : 'Office Automation Agents';
  const pageSubTitle = categorySlug === 'chatbots' ? 'Smarter Conversations, Made Easy.' : 'Your Smart Digital Assistants.';

  // Map category slugs to Heroicons components
  const categoryIcons = {
    'chatbots': ChatBubbleLeftRightIcon,
    'office-automation': BuildingOffice2Icon,
  };

  // Get the correct icon component based on the category
  const IconComponent = categoryIcons[categorySlug] || BuildingOffice2Icon;
  
  // New variables for the primary action button based on category
  const isOfficeAutomation = categorySlug === 'office-automation';
  const primaryButtonText = isOfficeAutomation ? 'Contact Us' : 'Subscribe';
  const primaryButtonHref = isOfficeAutomation ? '/contact' : `/pricing?plan=${'app.id_placeholder'}`; // app.id will be inserted inside the map

  if (appsForCategory.length === 0) {
    notFound(); // Display a 404 page if the category slug is invalid
  }

  return (
    <>
      <Navbar />
      <main className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="absolute inset-0 w-full h-full z-0">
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
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-800 dark:text-white mb-2 tracking-wide">
            {pageTitle}
          </h1>
          <p className="font-extrabold text-lg sm:text-xl text-gray-600 dark:text-gray-400 mb-12 animate-fade-in-down">
            {pageSubTitle}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {appsForCategory.map(app => (
              <div
                key={app.id}
                className="group p-8 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 backdrop-blur-sm flex flex-col items-start text-left transform transition-all duration-300 hover:scale-105 hover:shadow-2xl"
              >
                {/* Dynamically rendered Icon based on category */}
                <div className="w-20 h-20 mb-6 mx-auto flex items-center justify-center">
                  <IconComponent className="w-full h-full text-blue-500 dark:text-purple-400 transform transition-all duration-500 group-hover:scale-110" />
                </div>

                <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-2 text-center w-full">
                  {app.name}
                </h2>
                <p className="font-bold text-gray-600 dark:text-gray-400 mb-6 flex-grow text-center">
                  {app.description}
                </p>
                <div className="mt-auto flex flex-col sm:flex-row gap-4 w-full">
                  <Link href={`/learn-more/${app.id}`} className="font-extrabold flex-1 text-center px-6 py-3 rounded-full text-gray-800 dark:text-gray-200 border border-gray-600 dark:border-gray-700 transition-all duration-300 hover:bg-gray-200/50 dark:hover:bg-gray-700/50 hover:shadow-md">
                    Learn More
                  </Link>
                  
                  {/* **Conditional Primary Action Button** */}
                  <Link 
                    href={isOfficeAutomation ? '/contact' : `/pricing?plan=${app.id}`} 
                    className="font-extrabold flex-1 text-center px-6 py-3 rounded-full text-white shadow-lg transition-all duration-300 hover:scale-105 bg-gradient-to-r from-blue-500 via-purple-600 to-teal-500"
                  >
                    {primaryButtonText}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}