"use client";
import Link from 'next/link';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import { useState, useEffect } from 'react';
import { SparklesCore } from '@/components/sections/ui/Sparkles';

// Bot data enhanced with icon, emoji, tags
const bots = [
  {
    name: "LogicBot",
    emoji: "🧠",
    color: "purple-500",
    link: "/chatbots/hardcoded",
    description: "Logical reasoning and structured queries.",
    tags: ["Logical", "Structured Query", "AI"],
    icon: "/images/realbot.png", // supply this asset or use a fallback
    // content: (
    //   <>
    //     <p className="text-white mb-4">Share your thoughts…</p>
    //     <div className="flex justify-between items-center bg-gray-900/50 rounded-md p-2">
    //       <input
    //         type="text"
    //         placeholder="Type or speak your message..."
    //         className="bg-transparent outline-none flex-grow text-sm px-2 py-1 text-white"
    //       />
    //       <button className="h-10 w-10 bg-purple-600 rounded-md flex items-center justify-center text-white">
    //         <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
    //           <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
    //         </svg>
    //       </button>
    //     </div>
    //   </>
    // )
  },
  {
    name: "OmniQ",
    emoji: "🌐",
    color: "green-500",
    link: "/chatbots/scraping",
    description: "Loads data from URLs instantly.",
    tags: ["Web loading", "Instant Answer", "Data"],
    icon: "/images/chatbot.png",
    // content: (
    //   <>
    //     <div className="flex items-center bg-gray-900/50 rounded-md p-2 mb-4">
    //       <input
    //         type="text"
    //         placeholder="Enter website URL to load data..."
    //         className="bg-transparent outline-none flex-grow text-sm px-2 py-1 text-white"
    //       />
    //       <button className="px-4 py-2 bg-green-500 rounded-md font-bold text-white">Load Data</button>
    //     </div>
    //     <div className="h-32 bg-gray-900 rounded-lg"></div>
    //   </>
    // )
  },
  {
    name: "NexaCareer",
    emoji: "🎓",
    color: "purple-500",
    link: "/helmcareer",
    description: "Personalized career advice based on your resume.",
    tags: ["Career", "Advice", "Resume"],
    icon: "/images/smartbot.png",
    // content: (
    //   <>
    //     <h3 className="text-lg font-semibold text-center mb-2 text-white">Your Resume</h3>
    //     <p className="text-xs text-gray-400 text-center mb-4">
    //       Paste the text from your resume here to personalize all recommendations.
    //     </p>
    //     <textarea
    //       className="w-full h-32 bg-gray-900 rounded-md p-2 text-sm text-white resize-none mb-4"
    //     ></textarea>
    //   </>
    // )
  },
  {
    name: "AuraBot",
    emoji: "🗣️",
    color: "purple-500",
    link: "/chatbots/voice",
    description: "Voice‑enabled: speak & it responds.",
    tags: ["Voice", "Speech Recognition", "Hands‑Free"],
    icon: "/images/freebot.png",
    // content: (
    //   <>
    //     <div className="h-40 bg-gray-900 rounded-lg mb-4"></div>
    //     <div className="flex items-center bg-gray-900/50 rounded-md p-2">
    //       <input
    //         type="text"
    //         placeholder="Type or speak your message..."
    //         className="bg-transparent outline-none flex-grow text-sm px-2 py-1 text-white"
    //       />
    //       <button className="h-10 w-10 bg-purple-600 rounded-md flex items-center justify-center text-white mr-2">
    //         <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
    //           <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
    //         </svg>
    //       </button>
    //       <button className="h-10 w-10 bg-gray-600 rounded-md flex items-center justify-center text-white">
    //         <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
    //           <path d="M12 14.8c1.65 0 3-1.35 3-3V5c0-1.65-1.35-3-3-3S9 3.35 9 5v6.8c0 1.65 1.35 3 3 3zM10.5 5c0-.83.67-1.5 1.5‑1.5s1.5.67 1.5 1.5v6.8c0 .83‑.67 1.5‑1.5 1.5s-1.5‑.67‑1.5‑1.5V5zM12 18c2.81 0 5.14‑2.11 5.4‑4.8H18c0 3.87‑3.23 7‑7 7v4h2v‑4c3.87 0 7‑3.13 7‑7h‑1.5c‑.26 2.69‑2.59 4.8‑5.4 4.8zm‑1.5‑1.5v‑3h3v3h‑3z" />
    //         </svg>
    //       </button>
    //     </div>
    //   </>
    // )
  }
];

export default function CategoriesShowcasePage() {
  const [activeBotIndex, setActiveBotIndex] = useState(0);

  const goToNextBot = () => {
    setActiveBotIndex((prevIndex) => (prevIndex + 1) % bots.length);
  };

  const goToPrevBot = () => {
    setActiveBotIndex((prevIndex) => (prevIndex - 1 + bots.length) % bots.length);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      goToNextBot();
    }, 5000);

    return () => clearTimeout(timer);
  }, [activeBotIndex]);

  const getGradientClasses = (color: string) => {
    switch (color) {
      case "purple-500":
        return "from-purple-500 to-purple-700";
      case "green-500":
        return "from-green-500 to-green-700";
      default:
        return "from-gray-500 to-gray-700";
    }
  };

  return (
    <>
      <Navbar />
      <main className="text-white min-h-screen py-6 relative overflow-hidden">
        {/* Thematic Background Image */}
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

        {/* Overlay for readability */}
        <div className="absolute inset-0 z-10"></div>

        {/* Content */}
        <div className="container mx-auto px-4 text-center relative z-20">
          {/* Carousel Section */}
          <div className="relative flex items-center justify-center h-[500px] mb-16">
            {/* Navigation Buttons */}
            <button
              onClick={goToPrevBot}
              className="absolute left-0 z-30 p-4 bg-gray-800/50 rounded-md hover:bg-gray-700 transition-colors"
            >
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 19l-7-7 7-7"
                ></path>
              </svg>
            </button>
            <button
              onClick={goToNextBot}
              className="absolute right-0 z-30 p-4 bg-gray-800/50 rounded-md hover:bg-gray-700 transition-colors"
            >
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 5l7 7-7 7"
                ></path>
              </svg>
            </button>

            {/* Carousel Track */}
            <div className="flex items-center justify-center w-full max-w-4xl mx-auto">
              {bots.map((bot, index) => {
                const isActive = index === activeBotIndex;
                const isPrev = index === (activeBotIndex - 1 + bots.length) % bots.length;
                const isNext = index === (activeBotIndex + 1) % bots.length;

                let transformValue = `translateX(${(index - activeBotIndex) * 120}%)`;
                let zIndex = 10;
                let opacity = 0.7;
                let scale = 0.80;

                if (isActive) {
                  transformValue = "translateX(0)";
                  zIndex = 30;
                  opacity = 1;
                  scale = 1;
                } else if (isPrev) {
                  transformValue = "translateX(-120%)";
                  zIndex = 20;
                  opacity = 0.8;
                } else if (isNext) {
                  transformValue = "translateX(120%)";
                  zIndex = 20;
                  opacity = 0.8;
                }

                return (
                  <div
                    key={bot.name}
                    className="absolute w-full max-w-md transition-all duration-500 ease-in-out"
                    style={{
                      transform: transformValue,
                      zIndex: zIndex,
                      opacity: opacity,
                      scale: scale,
                      transition: "transform 0.5s, opacity 0.5s, scale 0.5s"
                    }}
                  >
                    <div
                      className={`p-8 rounded-xl border border-gray-700 transition-colors mx-4
                        ${isActive ? 'bg-gradient-to-br from-blue-400 to-blue-500 text-gray-800 hover:border-gray-500' : `bg-gradient-to-br from-blue-300 to-blue-200 hover:border-${bot.color}`}
                      `}
                    >
                      {/* Icon + Emoji + Name */}
                      <div className="text-center mb-6">
                        {bot.icon ? (
                          <img
                            src={bot.icon}
                            alt={`${bot.name} icon`}
                            className="mx-auto w-26 h-26 mb-2 rounded-full shadow-md"
                          />
                        ) : (
                          <div className="text-5xl mb-2">{bot.emoji}</div>
                        )}
                        <h2 className="text-2xl font-bold">{bot.name}</h2>
                      </div>

                      {/* Tags */}
                      <div className="flex justify-center flex-wrap gap-2 mb-4">
                        {bot.tags?.map((tag, ti) => (
                          <span
                            key={ti}
                            className="bg-gray-800 text-white text-xs px-3 py-1 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Description */}
                      <p className="text-white mb-6 font-semibold">{bot.description}</p>

                      {/* Bot content preview */}
                      {/* <div
                        className={`p-6 rounded-lg border border-gray-700 shadow-xl min-h-[280px] flex flex-col justify-center
                          ${isActive ? 'bg-gray-900' : 'bg-gray-800'}
                        `}
                      >
                        {bot.content}
                      </div> */}

                      <Link href={bot.link}>
                        <button
                          className={`w-full px-6 py-3 mt-6 rounded-md font-bold text-white bg-gradient-to-r ${getGradientClasses(bot.color)} transition-transform duration-200 hover:scale-105 cursor-pointer`}
                        >
                          Start Free Trial
                        </button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grid / All Bots Section */}
          <section className="container mx-auto px-4 mt-20 relative z-20">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
              Explore AI Agents
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
  {bots.map((bot, index) => (
    <div
      key={index}
      // Add 'flex' and 'flex-col' to the card container
      className={`p-8 bg-gradient-to-br from-blue-400 to-blue-500 rounded-xl border border-gray-700 shadow-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:border-${bot.color} flex flex-col`}
    >
      {/* Wrap all content except the button in a div with 'flex-grow' */}
      <div className="flex-grow">
        <div className="text-center mb-4">
          {bot.icon ? (
            <img
              src={bot.icon}
              alt={`${bot.name} icon`}
              className="mx-auto w-26 h-26 mb-2 rounded-full shadow-md"
            />
          ) : (
            <div className="text-4xl mb-2">{bot.emoji}</div>
          )}
          <h3 className="text-2xl font-bold text-white">{bot.name}</h3>
        </div>

        <p className="text-white font-semibold mb-4">{bot.description}</p>

        <div className="flex justify-center flex-wrap gap-2 mb-4">
          {bot.tags?.map((tag, ti) => (
            <span
              key={ti}
              className="bg-gray-800 text-white text-xs px-3 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* The button will now be pushed to the bottom */}
      <Link href={bot.link}>
        <button
          className={`w-full px-6 py-3 mt-4 rounded-md font-bold cursor-pointer text-white bg-gradient-to-r ${getGradientClasses(bot.color)} transition-transform duration-200 hover:scale-105`}
        >
          Try Now
        </button>
      </Link>
    </div>
  ))}
</div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
