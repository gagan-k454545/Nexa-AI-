"use client";

import React, { useRef, useEffect, useState } from "react";
import { SparklesCore } from '@/components/sections/ui/Sparkles';
import { motion, AnimatePresence } from "framer-motion";
import { SendHorizonal } from "lucide-react";
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';
import Navbar from './common/Navbar';
import Footer from './common/Footer';

// --- Utility function to get the next reset time (assuming midnight UTC) ---
const getNextResetTime = (): string => {
  // Use UTC to ensure the reset time is consistent globally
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

// Message component to handle the bolding for the reset time and content
const MessageBubble: React.FC<{ msg: Message }> = ({ msg }) => {
  const textContent = msg.text.includes('**') 
    ? msg.text.split('**').map((segment, i) => (
        // Alternating between bold and normal text
        i % 2 === 1 ? <b key={i}>{segment}</b> : <span key={i}>{segment}</span>
      ))
    : msg.text;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.3 }}
      className={`relative my-2 py-3 px-4 rounded-2xl w-fit max-w-[70%] break-words shadow-md ${
        msg.sender === "user"
          ? "bg-purple-400 text-white self-end ml-auto"
          : "bg-white text-gray-800 self-start mr-auto"
      }`}
    >
      {/* Speech bubble tail */}
      <div
        className={`absolute top-3 w-0 h-0 border-t-8 border-b-8 ${
          msg.sender === "user"
            ? "border-l-8 border-l-purple-400 right-[-8px] border-t-transparent border-b-transparent"
            : "border-r-8 border-r-white left-[-8px] border-t-transparent border-b-transparent"
        }`}
      ></div>
      {textContent}
    </motion.div>
  );
};

export default function HardcodedChatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isAuthError, setIsAuthError] = useState(false);
  const [isLimitError, setIsLimitError] = useState(false); // New state for rate limit
  const [isTrialExpired, setIsTrialExpired] = useState(false); // 🔥 NEW STATE FOR TRIAL EXPIRATION
  const [resetTime, setResetTime] = useState(""); // State to store reset time
  const [showInstructions, setShowInstructions] = useState(true);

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
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    const res = await fetch(`/api${path}`, { ...options, headers });
    
    return res;
  };

  const handleSendMessage = async (message?: string) => {
    const messageToSend = message || input;
    const trimmedInput = messageToSend.trim();
    if (!trimmedInput) return;
    
    // Clear any previous errors when a new message is sent
    setIsLimitError(false);
    setIsTrialExpired(false); // 🔥 RESET TRIAL EXPIRATION STATE

    setMessages((prev) => [...prev, { text: trimmedInput, sender: "user" }]);
    setInput("");

    try {
      const res = await makeAuthenticatedRequest(`/ask?q=${encodeURIComponent(trimmedInput)}`);
      
      if (res.status === 401) {
        // --- Authentication Error (401) ---
        toast.error("You must be logged in to chat.");
        setMessages((prev) => [...prev, { text: "Authentication failed. Please log in to continue.", sender: "bot" }]);
        setIsAuthError(true);
        return;
      }
      
      // 🔥 NEW: TRIAL EXPIRATION CHECK (Assuming 403 Forbidden for expired trial)
      if (res.status === 403) { 
        const trialExpiredMessage = "Your **trial has expired**. Please **subscribe** to continue chatting!";
        toast.error("Trial Expired");
        setMessages((prev) => [...prev, { text: trialExpiredMessage, sender: "bot" }]);
        setIsTrialExpired(true);
        return;
      }
      // END: NEW TRIAL EXPIRATION CHECK
      
      if (res.status === 429) {
        // --- Rate Limit Error (429) ---
        const limitMessage = `Daily request limit reached. Your requests will reset at **${resetTime}**. Please try again then or check our pricing page for more options.`;
        toast.error("Request limit hit!");
        setMessages((prev) => [...prev, { text: limitMessage, sender: "bot" }]);
        setIsLimitError(true);
        return;
      }
      
      // Handle other successful responses
      const data = await res.json();
      const botMsg = { text: data.answer || "Sorry, I couldn't get a response right now.", sender: "bot" };
      setMessages((prev) => [...prev, botMsg]);

      setIsAuthError(false);
      
    } catch (error) {
      console.error("An error occurred:", error);
      // Fallback for network errors
      setMessages((prev) => [...prev, { text: `Error: Could not connect to the server.`, sender: "bot" }]);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const isDisabled = isLimitError || isTrialExpired; // Centralize disabled logic for input/button

  return (
    <div className="absolute top-0 left-0 w-full">
      <Navbar />
      <div className="relative y-0 flex flex-col items-center justify-center p-4 min-h-screen w-full overflow-hidden bg-gray-950">
        <Toaster position="top-center" />
        <div className="relative inset-0 bg-gradient-to-br from-gray-900 to-gray-700 z-0"></div>
        
        <SparklesCore
          id="sparkles-bg"
          background="transparent"
          minSize={2.0}
          maxSize={1.5}
          particleDensity={300}
          className="absolute inset-0 z-10 h-full w-full pointer-events-none"
          particleColor="#A78BFA"
        />
        
        {/* Instructions Panel */}
        <AnimatePresence>
          {showInstructions && !(isAuthError || isLimitError || isTrialExpired) && ( // Hide instructions on error/expiration
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.5 }}
              className="bg-gray-800/50 backdrop-blur-md rounded-xl p-6 mb-6 w-full max-w-xl z-20"
            >
              <h2 className="text-xl font-bold text-white mb-4">Welcome to LogicBot! 👋</h2>
              <ul className="list-disc list-inside text-gray-300 space-y-2 text-left">
                <li>This is a general-purpose AI chatbot.</li>
                <li>Ask any question you have in the text box below.</li>
                <li>You can type your message.</li>
                <li>If you are not logged in, you will be prompted to do so before chatting.</li>
              </ul>
              <button
                onClick={() => setShowInstructions(false)}
                className="mt-4 w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition-colors"
              >
                Got it! Let's get started.
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Chat Interface */}
        <div className="bg-white/10 backdrop-blur-lg rounded-md shadow-md shadow-purple-500/20 w-[90%] max-w-xl flex flex-col p-8 h-[75vh] z-20 transition-transform transform hover:scale-[1.01] duration-30">
          <h1 className="text-4xl font-extrabold text-center text-white mb-6 tracking-wide">
            <span className="bg-clip-text text-purple-400">
              Logic
            </span>
            <span className="text-gray-200">Bot</span>
          </h1>
          
          {/* Login/Signup/Error Panel */}
          <AnimatePresence>
            {(isAuthError || isLimitError || isTrialExpired) && ( // 🔥 CHECK FOR TRIAL EXPIRATION
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex flex-col justify-center gap-4 mb-4"
              >
                {isLimitError && (
                    <p className="text-sm text-center text-red-400 bg-red-900/50 p-2 rounded-lg">
                        You've hit your daily request limit! Resets at **{resetTime}**.
                    </p>
                )}

                {/* 🔥 TRIAL EXPIRED MESSAGE/CTA */}
                {isTrialExpired && (
                  <div className="bg-orange-900/50 p-3 rounded-lg text-center">
                      <p className="text-sm text-orange-300 font-semibold mb-2">
                          Your trial has ended. Upgrade to a paid plan for unlimited access.
                      </p>
                      <Link href="/pricing" className="px-6 py-2 rounded-full font-bold text-gray-900 bg-yellow-500 hover:bg-yellow-600 transition-colors shadow-lg inline-block">
                          See Subscription Plans
                      </Link>
                  </div>
                )}
                {/* END: TRIAL EXPIRED MESSAGE/CTA */}

                {isAuthError && (
                    <div className="flex justify-center gap-4">
                        <Link href="/login" className="px-6 py-2 rounded-full font-medium text-white bg-purple-600 hover:bg-purple-700 transition-colors">
                            Log In
                        </Link>
                        <Link href="/signup" className="px-6 py-2 rounded-full font-medium text-purple-600 border border-purple-600 hover:bg-purple-600 hover:text-white transition-colors">
                            Sign Up
                        </Link>
                    </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Messages display */}
          <div className="flex-1 overflow-y-auto mb-6 p-4 rounded-md h-96 border border-white/20">
            <AnimatePresence>
              {messages.map((msg, idx) => (
                <MessageBubble key={idx} msg={msg} />
              ))}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input and controls */}
          <div className="flex rounded-md overflow-hidden border border-white/30 bg-white/20 transition-all focus-within:ring-2 focus-within:ring-purple-400">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              className="flex-1 py-4 px-6 focus:outline-none bg-transparent text-white placeholder-gray-300"
              placeholder="Share your thoughts..."
              disabled={isDisabled} // Use combined disabled state
            />
            <button
              onClick={() => handleSendMessage(input)}
              className="bg-purple-600 text-white py-4 px-6 hover:bg-purple-700 transition-colors disabled:bg-gray-500"
              aria-label="Send message"
              disabled={isDisabled} // Use combined disabled state
            >
              <SendHorizonal size={24} />
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}