import { use } from 'react';
import { notFound } from 'next/navigation';
import { allApps, App } from '@/data/apps/apps-data';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import { SparklesCore } from '@/components/sections/ui/Sparkles';

// Define the type for the URL parameters
interface AppDetailsPageProps {
  params: Promise<{ appId: string }>;
}

// Function to generate static paths for pre-rendering all app pages
export async function generateStaticParams() {
  return allApps.map(app => ({
    appId: app.id,
  }));
}

export default function AppDetailsPage({ params }: AppDetailsPageProps) {
  const { appId } = use(params);

  // Find the specific app based on the appId from the URL
  const app: App | undefined = allApps.find(app => app.id === appId);

  // If the app is not found, show a 404 page
  if (!app) {
    notFound();
  }

  // Render the app's details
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
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-800 dark:text-white mb-4">
              {app.name}
            </h1>
            <p className="font-bold text-lg sm:text-xl text-gray-600 dark:text-gray-400 mb-8">
              {app.description}
            </p>
            
            {/* You can add more detailed content here */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 text-left">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Features</h2>
              <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                {app.features && app.features.map((feature, index) => (
                  <li key={index}>{feature}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}