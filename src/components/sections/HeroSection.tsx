// components/HeroSection.js
import React from 'react';
import Link from 'next/link';
import { SparklesCore } from './ui/Sparkles'; 
import TypingEffect from '../TypingEffect'; // Import the new component

export default function HeroSection() {
  return (
    <section className="relative flex flex-col items-center justify-center py-25 md:py-25 text-center overflow-hidden">
      {/* Background with animated sparkes */}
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

      {/* Hero Content */}
      <div className="relative z-10 px-4 sm:px-6 lg:px-8 max-w-4xl">
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-purple-500 dark:text-white leading-tight">
          Making advanced AI smarter<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-teal-400"> simpler and accessible for everyone.</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-gray-300">
          <span className="inline-block ml-2">
            <TypingEffect />
          </span>
          .
        </p>

        {/* CTA Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/categories" className="font-extrabold px-8 py-3 rounded-full text-white shadow-lg transition-transform hover:scale-105 bg-gradient-to-r from-blue-500 via-purple-600 to-teal-500">
            Explore Apps
          </Link>
          {/* <Link href="/trial" className="font-extrabold px-8 py-3 rounded-full text-gray-200 border border-white backdrop-blur-sm transition-colors hover:bg-white/10">
            Start Free Trial
          </Link> */}
        </div>
      </div>
    </section>
  );
}