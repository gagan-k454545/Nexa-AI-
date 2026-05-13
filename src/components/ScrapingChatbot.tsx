"use client";

import React, { useRef, useEffect, useState } from "react";
import { SparklesCore } from "@/components/sections/ui/Sparkles";
import { motion, AnimatePresence } from "framer-motion";
import { SendHorizonal, Link as LinkIcon } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import Link from "next/link";
import Navbar from "./common/Navbar";
import Footer from "./common/Footer";

// --- Utility function to get the next reset time (midnight UTC) ---
const getNextResetTime = (): string => {
  // Current time is Saturday, October 25, 2025 at 1:59:09 PM IST.
  // We assume the reset is at midnight UTC on the next day (October 26th, 2025).
  const nowUtc = new Date();
  const tomorrowUtc = new Date(
    nowUtc.getUTCFullYear(),
    nowUtc.getUTCMonth(),
    nowUtc.getUTCDate() + 1, // Move to the next day
    0, // Midnight (00:00:00)
    0,
    0,
    0
  );

  // Convert to user's local time string for display
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  };
  return tomorrowUtc.toLocaleTimeString(undefined, options);
};
// --------------------------------------------------------------------------

interface Message {
  text: string;
  sender: "user" | "bot";
}

// Message component to handle the bolding for the reset time
const MessageBubble: React.FC<{ msg: Message }> = ({ msg }) => {
    // Check for **text** formatting
    const textContent = msg.text.includes('**')
      ? msg.text.split('**').map((segment, i) => (
          // Alternating between bold and normal text
          i % 2 === 1 ? <b key={i}>{segment}</b> : <span key={i}>{segment}</span>
        ))
      : msg.text;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className={`relative py-3 px-4 rounded-2xl max-w-[75%] break-words shadow ${
          msg.sender === "user"
            ? "bg-purple-500 text-white self-end ml-auto"
            : "bg-white text-gray-800 self-start mr-auto"
        }`}
      >
        {/* Comic-style tail */}
        <div
          className={`absolute top-3 w-0 h-0 border-t-8 border-b-8 ${
            msg.sender === "user"
              ? "border-l-8 border-l-purple-500 right-[-8px] border-t-transparent border-b-transparent"
              : "border-r-8 border-r-white left-[-8px] border-t-transparent border-b-transparent"
          }`}
        ></div>
        {textContent}
      </motion.div>
    );
};

export default function ScrapingChatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [url, setUrl] = useState("");
  const [scraping, setScraping] = useState(false);
  const [isAuthError, setIsAuthError] = useState(false);
  const [isLimitError, setIsLimitError] = useState(false); // New state for rate limit
  const [isTrialExpired, setIsTrialExpired] = useState(false); // 🔥 NEW STATE FOR TRIAL EXPIRATION
  const [resetTime, setResetTime] = useState(""); // State to store reset time
  const [showInstructions, setShowInstructions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Calculate reset time once on component mount
  useEffect(() => {
    setResetTime(getNextResetTime());
  }, []);

  const makeAuthenticatedRequest = async (path: string, options: RequestInit = {}): Promise<Response> => {
    const token = localStorage.getItem("token");
    if (!token) {
      return new Response(JSON.stringify({ message: "User is not authenticated. Please log in." }), { status: 401 });
    }

    const headers = {
      ...options.headers,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    return await fetch(`${path}`, { ...options, headers });
  };

  const handleSendMessage = async (message?: string) => {
    const messageToSend = message || input;
    const trimmedInput = messageToSend.trim();
    if (!trimmedInput) return;

    // Clear previous errors when a new message is sent
    setIsLimitError(false);
    setIsTrialExpired(false); // Reset trial expiration state

    setMessages((prev) => [...prev, { text: trimmedInput, sender: "user" }]);
    setInput("");

    try {
      const res = await makeAuthenticatedRequest(`/api/ask?q=${encodeURIComponent(trimmedInput)}`);

      if (res.status === 401) {
        toast.error("You must be logged in to chat.");
        setIsAuthError(true);
        setMessages((prev) => [...prev, { text: "Authentication failed. Please log in to continue.", sender: "bot" }]);
        return;
      }
      
      // 🔥 NEW: TRIAL EXPIRATION CHECK
      if (res.status === 403) { 
        const trialExpiredMessage = "Your **trial has expired**. Please **subscribe** to continue chatting!";
        toast.error("Trial Expired");
        setIsTrialExpired(true);
        setMessages((prev) => [...prev, { text: trialExpiredMessage, sender: "bot" }]);
        return;
      }
      // END: NEW TRIAL EXPIRATION CHECK

      if (res.status === 429) {
        const limitMessage = `Daily chat request limit reached. Your limit will reset at **${resetTime}**.`;
        toast.error("Chat limit hit!");
        setIsLimitError(true);
        setMessages((prev) => [...prev, { text: limitMessage, sender: "bot" }]);
        return;
      }

      const data = await res.json();
      setMessages((prev) => [...prev, { text: data.answer, sender: "bot" }]);
      setIsAuthError(false);
    } catch (error) {
      console.error("An error occurred:", error);
      setMessages((prev) => [...prev, { text: `Error: ${error instanceof Error ? error.message : "An unknown error occurred."}`, sender: "bot" }]);
    }
  };

  const handleScrape = async () => {
    const trimmedUrl = url.trim();
    if (!trimmedUrl) return;

    // Clear previous errors before scraping
    setIsLimitError(false);
    setIsTrialExpired(false); // Reset trial expiration state

    setScraping(true);
    setMessages((prev) => [...prev, { text: `Scraping data from: ${trimmedUrl}...`, sender: "bot" }]);

    try {
      const res = await makeAuthenticatedRequest(`/scrape?url=${encodeURIComponent(trimmedUrl)}`);
      
      if (res.status === 401) {
        toast.error("You must be logged in to scrape.");
        setIsAuthError(true);
        setMessages((prev) => [...prev, { text: "Authentication failed. Please log in to continue.", sender: "bot" }]);
        setScraping(false);
        return;
      }

      // 🔥 NEW: TRIAL EXPIRATION CHECK
      if (res.status === 403) {
        const trialExpiredMessage = "Your **trial has expired**. Please **subscribe** to continue scraping!";
        toast.error("Trial Expired");
        setIsTrialExpired(true);
        setMessages((prev) => [...prev, { text: trialExpiredMessage, sender: "bot" }]);
        setScraping(false);
        return;
      }
      // END: NEW TRIAL EXPIRATION CHECK

      if (res.status === 429) {
        const limitMessage = `Daily scraping limit reached. Your limit will reset at **${resetTime}**.`;
        toast.error("Scraping limit hit!");
        setIsLimitError(true);
        setMessages((prev) => [...prev, { text: limitMessage, sender: "bot" }]);
        setScraping(false);
        return;
      }

      const data = await res.json();
      setMessages((prev) => [...prev, { text: data.message, sender: "bot" }]);
      setIsAuthError(false);
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : "Unknown error occurred during scraping.";
      setMessages((prev) => [...prev, { text: `Error: ${errMessage}`, sender: "bot" }]);
    } finally {
      setScraping(false);
      setUrl("");
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const isDisabled = scraping || isLimitError || isTrialExpired; // Centralize disabled logic

  return (
    <div className="absolute top-0 left-0 w-full">
      <Navbar />
    <div className="absolute min-h-screen w-full bg-gray-950 text-white overflow-hidden">
      <Toaster position="top-center" />

      {/* Sparkles background */}
      <SparklesCore
        id="sparkles-bg"
        background="transparent"
        minSize={2.0}
        maxSize={1.5}
        particleDensity={300}
        className="absolute inset-0 z-0 pointer-events-none"
        particleColor="#A78BFA"
      />

      {/* Main Content */}
      <div className="relative z-10 px-4 py-8 flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto">
        {/* Left Panel – Scraping */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl w-full lg:w-1/2 p-6 border border-white/20">
          <h2 className="text-2xl font-bold text-purple-400 mb-4">🔍 Scrape a Website</h2>
          <div className="flex items-center bg-white/20 rounded-lg overflow-hidden border border-white/30 mb-4">
            <span className="p-3 text-white/70">
              <LinkIcon size={20} />
            </span>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleScrape()}
              placeholder="Enter website URL..."
              className="flex-1 p-3 bg-transparent text-white placeholder-gray-300 focus:outline-none"
              disabled={isDisabled} // Use combined disabled state
            />
            <button
              onClick={handleScrape}
              disabled={isDisabled} // Use combined disabled state
              className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-5 py-3 font-semibold hover:brightness-110 transition disabled:bg-gray-500 disabled:from-gray-500 disabled:to-gray-600"
            >
              {scraping ? "Loading..." : "Load Data"}
            </button>
          </div>

          <AnimatePresence>
            {showInstructions && !(isAuthError || isLimitError || isTrialExpired) && ( // Hide instructions on error
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="bg-gray-800/40 backdrop-blur rounded-lg p-4"
              >
                <h3 className="text-lg font-semibold mb-2">How to Use:</h3>
                <ul className="list-disc list-inside text-gray-300 text-sm space-y-1">
                  <li>Paste a website URL above.</li>
                  <li>Click "Load Data" to extract content.</li>
                  <li>Then ask questions in the chat →</li>
                </ul>
                <button
                  onClick={() => setShowInstructions(false)}
                  className="mt-4 w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded transition"
                >
                  Got it!
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Rate Limit/Auth/Trial Error Display */}
          {(isAuthError || isLimitError || isTrialExpired) && ( // 🔥 CHECK FOR TRIAL EXPIRATION
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-4 p-4 rounded-lg text-center"
            >
              {isLimitError && (
                  <p className="text-sm text-red-400 bg-red-900/50 p-2 rounded-lg mb-2">
                    You've hit your daily limit! Resets at **{resetTime}**.
                  </p>
              )}

              {/* 🔥 TRIAL EXPIRED MESSAGE */}
              {isTrialExpired && (
                <div className="bg-orange-900/50 p-3 rounded-lg mb-2">
                    <p className="text-sm text-orange-300 font-semibold mb-2">
                        Your trial has ended. Upgrade to a paid plan for unlimited access.
                    </p>
                    <Link href="/pricing" className="px-4 py-2 bg-yellow-500 rounded hover:bg-yellow-600 transition font-bold text-gray-900 shadow-lg inline-block">
                        See Subscription Plans
                    </Link>
                </div>
              )}
              {/* END: TRIAL EXPIRED MESSAGE */}
              
              {isAuthError && (
                  <div className="flex justify-center gap-4">
                      <Link href="/login" className="px-4 py-2 bg-purple-600 rounded hover:bg-purple-700 transition">Login</Link>
                      <Link href="/signup" className="px-4 py-2 border border-purple-600 text-purple-600 rounded hover:bg-purple-600 hover:text-white transition">Sign Up</Link>
                  </div>
              )}
            </motion.div>
          )}
          
        </div>

        {/* Right Panel – Chat */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl w-full lg:w-1/2 p-6 border border-white/20 flex flex-col h-[75vh]">
          <h2 className="text-2xl font-bold text-purple-400 mb-4">💬 Chat with OmniQ</h2>
          <div className="flex-1 overflow-y-auto pr-2 space-y-2">
            <AnimatePresence>
              {messages.map((msg, idx) => (
                <MessageBubble key={idx} msg={msg} />
              ))}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          <div className="mt-4 flex bg-white/20 rounded-md overflow-hidden border border-white/30">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Type your message here..."
              className="flex-1 p-4 bg-transparent text-white placeholder-gray-300 focus:outline-none"
              disabled={isDisabled} // Use combined disabled state
            />
            <button
              onClick={() => handleSendMessage()}
              className="bg-purple-600 text-white px-6 hover:bg-purple-700 transition disabled:bg-gray-500"
              disabled={isDisabled} // Use combined disabled state
            >
              <SendHorizonal size={20} />
            </button>
          </div>
        </div>
      </div>
      <div/>
      <Footer />
    </div>
    
    </div>
  );
}