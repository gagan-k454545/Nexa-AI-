"use client";

import React, { useRef, useEffect, useState } from "react";
import { SparklesCore } from '@/components/sections/ui/Sparkles';
import { motion, AnimatePresence } from "framer-motion";
// Added AlertTriangle icon
import { SendHorizonal, Mic, MicOff, Volume2, VolumeX, AlertTriangle } from "lucide-react";
import toast, { Toaster } from 'react-hot-toast'; 
import Link from 'next/link';
import Navbar from './common/Navbar';
import Footer from './common/Footer';

// --- Utility function to get the next reset time (midnight UTC) ---
const getNextResetTime = (): string => {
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
    weekday: 'short',
    year: 'numeric', 
    month: 'short',
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit', 
    timeZoneName: 'short' 
  };
  return tomorrowUtc.toLocaleTimeString(undefined, options);
};
// --------------------------------------------------------------------------

// Type definitions for messages
interface Message {
  text: string;
  sender: "user" | "bot";
}

export default function VoiceChatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isAuthError, setIsAuthError] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [isRateLimited, setIsRateLimited] = useState(false); // State for rate limit
  const [isTrialExpired, setIsTrialExpired] = useState(false); // 🔥 NEW STATE FOR TRIAL EXPIRATION
  const [resetTime, setResetTime] = useState(""); // State to store reset time

  // Web Speech API instances
  const recognition = useRef<any>(null);
  const utterance = useRef<any>(null);
  
  // Calculate reset time once on component mount
  useEffect(() => {
    setResetTime(getNextResetTime());
  }, []);

  // --- Utility for Authenticated Requests ---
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

  // --- Speech Recognition (Voice Input) ---
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      recognition.current = new SpeechRecognition();
      recognition.current.continuous = false;
      recognition.current.interimResults = false;
      recognition.current.lang = 'en-US';

      recognition.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        handleSendMessage(transcript);
      };

      recognition.current.onstart = () => setIsListening(true);
      recognition.current.onend = () => setIsListening(false);
      recognition.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast.error(`Speech recognition failed: ${event.error}. Please try again.`);
      };

      navigator.permissions.query({ name: 'microphone' as PermissionName })
        .then(result => {
          setPermissionGranted(result.state === 'granted');
          result.onchange = () => setPermissionGranted(result.state === 'granted');
        })
        .catch(error => console.error("Permission API not supported or error:", error));
    } else {
      console.warn("Speech Recognition API is not supported in this browser.");
      toast.error("Your browser does not support speech recognition.");
    }
  }, []);

  const startListening = () => {
    // Check if both recognition object and mediaDevices API exist
    if (recognition.current && navigator.mediaDevices) {
      if (!permissionGranted) {
        navigator.mediaDevices.getUserMedia({ audio: true })
          .then(() => {
            setPermissionGranted(true);
            recognition.current.start();
          })
          .catch(err => toast.error('Microphone access is required to use voice input.'));
      } else {
        recognition.current.start();
      }
    } else {
      // Provide a user-friendly error message if the API is not supported
      toast.error("Voice input is not supported in this browser or environment.");
    }
  };

  const stopListening = () => {
    if (recognition.current && isListening) {
      recognition.current.stop();
    }
  };

  // --- Text-to-Speech (Voice Output) ---
  useEffect(() => {
    if ('speechSynthesis' in window) {
      utterance.current = new SpeechSynthesisUtterance();
      utterance.current.onstart = () => setIsSpeaking(true);
      utterance.current.onend = () => setIsSpeaking(false);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    const lastMessage = messages[messages.length - 1];
    // Only speak if not rate limited AND not trial expired (since the bot message will say the limit/expiration)
    if (lastMessage && lastMessage.sender === "bot" && !isRateLimited && !isTrialExpired) {
      speakMessage(lastMessage.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  const speakMessage = (text: string) => {
    if ('speechSynthesis' in window && utterance.current) {
      window.speechSynthesis.cancel();
      // Strip markdown bolding for speech synthesis
      const cleanText = text.replace(/\*\*/g, '');
      utterance.current.text = cleanText;
      window.speechSynthesis.speak(utterance.current);
    }
  };

  const stopSpeaking = () => window.speechSynthesis.cancel();

  // --- Core Chat Logic & API Call ---
  const handleSendMessage = async (message?: string) => {
    const messageToSend = message || input;
    const trimmedInput = messageToSend.trim();
    
    // 🔥 Check both rate limit and trial expiration before sending
    if (!trimmedInput || isRateLimited || isTrialExpired) return;

    setMessages((prev) => [...prev, { text: trimmedInput, sender: "user" }]);
    setInput("");
    
    // Clear previous error states when a new message is sent
    setIsRateLimited(false);
    setIsTrialExpired(false);
    setIsAuthError(false);

    try {
      const res = await makeAuthenticatedRequest(`/ask?q=${encodeURIComponent(trimmedInput)}`);
      
      // --- Authentication Check (401) ---
      if (res.status === 401) {
        toast.error("You must be logged in to chat.");
        setMessages((prev) => [...prev, { text: "Authentication failed. Please log in to continue.", sender: "bot" }]);
        setIsAuthError(true);
        return;
      }
      
      // 🔥 NEW: TRIAL EXPIRATION CHECK (403 Forbidden)
      if (res.status === 403) { 
        const trialExpiredMessage = "Your **trial has expired**. Please **subscribe** to continue chatting!";
        toast.error("Trial Expired! 🛑");
        setMessages((prev) => [...prev, { text: trialExpiredMessage, sender: "bot" }]);
        setIsTrialExpired(true);
        return;
      }
      // END: NEW TRIAL EXPIRATION CHECK

      // --- Rate Limit Check (429) ---
      if (res.status === 429) {
        const limitMessage = `Daily chat request limit reached. Your limit will reset at **${resetTime}**.`;
        
        // ENHANCED TOAST: Showing the reset time
        toast.error(() => (
          <div>
            <p className="font-bold">Daily Chat Limit Reached! 🛑</p>
            <p className="text-sm mt-1">Please try again after <b className="text-white">{resetTime}</b>.</p>
          </div>
        ), { duration: 6000 }); 

        setMessages((prev) => [...prev, { text: limitMessage, sender: "bot" }]);
        setIsRateLimited(true);
        return;
      }
      
      const data = await res.json();
      const botMsg = { text: data.answer, sender: "bot" };
      setMessages((prev) => [...prev, botMsg]);

      // Ensure error states are false on success
      setIsAuthError(false);
      setIsRateLimited(false); 
      setIsTrialExpired(false);
      
    } catch (error: any) {
      console.error("An error occurred:", error);
      setMessages((prev) => [...prev, { text: `Error: ${error.message}`, sender: "bot" }]);
      setIsRateLimited(false);
      setIsTrialExpired(false);
    }
  };

  // Function to render a message bubble that supports bolding (from the previous example)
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
  
  // 🔥 COMBINE DISABLED STATE
  const isDisabled = isRateLimited || isTrialExpired;

  return (
    <div className="absolute top-0 left-0 w-full">
      <Navbar />
    <div className="min-h-screen relative flex flex-col items-center justify-center p-4 bg-gray-950 w-screen overflow-hidden">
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

      <div className="bg-white/10 backdrop-blur-lg rounded-md shadow-md shadow-purple-500/20 w-[90%] max-w-xl flex flex-col p-8 h-[75vh] z-20 transition-transform transform hover:scale-[1.01] duration-30">
        <h1 className="text-4xl font-extrabold text-white text-center mb-6 tracking-wide">
          <span className="bg-clip-text text-transparent bg-purple-400">
            Aura
          </span>
          <span className="text-gray-200">Bot</span>
        </h1>
        
        {/* TOP ALERT PANEL for Rate Limit and Trial Expiration */}
        <AnimatePresence>
          {(isRateLimited || isTrialExpired) && ( // 🔥 CHECK FOR TRIAL EXPIRATION
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full backdrop-blur rounded-lg p-3 text-center mb-4 transition duration-500"
            >
                {isRateLimited && (
                    <div className="bg-red-800/80 border border-red-600 rounded-lg p-3">
                        <div className="flex items-center justify-center space-x-2">
                            <AlertTriangle className="text-red-300" size={20} />
                            <p className="font-bold text-sm text-white">Daily Limit Reached! 😔</p>
                        </div>
                        <p className="text-xs text-red-100 mt-1">
                            Chat is disabled until your limit resets at <b className="text-yellow-300">{resetTime}</b>.
                        </p>
                    </div>
                )}
                
                {/* 🔥 TRIAL EXPIRED ALERT */}
                {isTrialExpired && (
                    <div className="bg-orange-800/80 border border-orange-600 rounded-lg p-3 mt-2">
                        <div className="flex items-center justify-center space-x-2">
                            <AlertTriangle className="text-orange-300" size={20} />
                            <p className="font-bold text-sm text-white">Trial Expired! ⏳</p>
                        </div>
                        <p className="text-xs text-orange-100 mt-1 mb-2">
                            Your free trial has ended. Please subscribe to continue chatting.
                        </p>
                        <Link href="/pricing" className="px-4 py-1.5 rounded-full font-bold text-gray-900 bg-yellow-400 hover:bg-yellow-500 transition-colors text-sm">
                            Upgrade Now
                        </Link>
                    </div>
                )}
                {/* END: TRIAL EXPIRED ALERT */}
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Instructions Panel */}
        <AnimatePresence>
          {showInstructions && !isDisabled && ( // Only show instructions if not disabled by limit/expiration
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-gray-800/50 backdrop-blur-md rounded-xl p-6 mb-6 w-full z-20"
            >
              <h2 className="text-xl font-bold text-white mb-4">Welcome to VivoBot! 🗣️</h2>
              <ul className="list-disc list-inside text-gray-300 space-y-2 text-left">
                <li>Voice Input: Click the microphone button <Mic size={16} className="inline-block" /> to speak your message instead of typing.</li>
                <li>Voice Output: VivoBot can speak its responses aloud. Click the speaker button <Volume2 size={16} className="inline-block" /> to hear the latest message.</li>
                <li>Controls: The buttons will change color to show their active state (e.g., <MicOff size={16} className="inline-block" /> when listening).</li>
                <li>Remember: You'll need to grant microphone permission for voice input to work.</li>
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
        
        {/* Login/Signup Buttons */}
        <AnimatePresence>
          {isAuthError && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex justify-center gap-4 mb-4"
            >
              <Link href="/login" className="px-6 py-2 rounded-full font-medium text-white bg-purple-600 hover:bg-purple-700 transition-colors">
                Log In
              </Link>
              <Link href="/signup" className="px-6 py-2 rounded-full font-medium text-purple-600 border border-purple-600 hover:bg-purple-600 hover:text-white transition-colors">
                Sign Up
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Messages display */}
        <div className="flex-1 overflow-y-auto mb-6 p-4 rounded-md border border-white/20">
          <AnimatePresence>
            {messages.map((msg, idx) => (
              <MessageBubble key={idx} msg={msg} />
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input and controls */}
        <div className="flex flex-col gap-4">
          <div className="flex rounded-md overflow-hidden bg-white/20 border border-white/30 transition-all focus-within:ring-2 focus-within:ring-purple-400">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              className="flex-1 py-4 px-6 bg-transparent text-white placeholder-gray-300 focus:outline-none"
              placeholder={isDisabled ? `Access disabled: Trial expired or limit reached.` : "Type or speak your message..."} // Updated placeholder
              disabled={isDisabled} // Use combined disabled state
            />
            <button
              onClick={() => handleSendMessage(input)}
              className={`text-white py-4 px-6 transition-colors ${
                isDisabled ? 'bg-gray-500' : 'bg-purple-600 hover:bg-purple-700'
              }`}
              aria-label="Send message"
              disabled={isDisabled} // Use combined disabled state
            >
              <SendHorizonal size={24} />
            </button>
          </div>

          <div className="flex justify-center gap-4">
            <button
              onClick={isListening ? stopListening : startListening}
              className={`p-4 rounded-full shadow-lg transition-all duration-300 ${isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-white/20 hover:bg-white/30'} text-white`}
              aria-label={isListening ? "Stop listening" : "Start listening"}
              disabled={isDisabled} // Disable voice input if trial expired or rate limited
            >
              {isListening ? <MicOff size={24} /> : <Mic size={24} />}
            </button>
            <button
              onClick={isSpeaking ? stopSpeaking : () => speakMessage(messages[messages.length - 1]?.text)}
              className={`p-4 rounded-full shadow-lg transition-all duration-300 ${isSpeaking ? 'bg-purple-500 hover:bg-purple-600' : 'bg-white/20 hover:bg-white/30'} text-white`}
              aria-label={isSpeaking ? "Stop speaking" : "Read last message"}
              disabled={messages.length === 0}
            >
              {isSpeaking ? <VolumeX size={24} /> : <Volume2 size={24} />}
            </button>
          </div>
        </div>
      </div>
      </div>
      <Footer />
    </div>
  );
}