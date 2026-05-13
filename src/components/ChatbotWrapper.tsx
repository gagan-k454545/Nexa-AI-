"use client";

import { JSX, useState } from "react";

// Define a type for your messages to make the code cleaner
interface Message {
  text: string;
  sender: "user" | "bot";
}

interface ChatbotWrapperProps {
  children: (props: {
    messages: Message[];
    input: string;
    setInput: (input: string) => void;
    handleSendMessage: () => void;
    url: string;
    setUrl: (url: string) => void;
    scraping: boolean;
    handleScrape: () => void;
  }) => JSX.Element;
}

export default function ChatbotWrapper({ children }: ChatbotWrapperProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [url, setUrl] = useState("");
  const [scraping, setScraping] = useState(false);

  // This is the common scraping logic, same as your original code
  const handleScrape = async () => {
    if (!url.trim()) return;
    setScraping(true);
    // Corrected type for sender
    setMessages((prev) => [...prev, { text: `Scraping data from: ${url}...`, sender: "bot" }]);

    try {
      const res = await fetch(`/api/scrape?url=${encodeURIComponent(url)}`);
      const data = await res.json();
      // Corrected type for sender
      setMessages((prev) => [...prev, { text: data.message, sender: "bot" }]);
    } catch (error) {
      console.error("An error occurred during scraping:", error);
      // Corrected type for sender
      setMessages((prev) => [...prev, { text: "Failed to scrape the website. Please check the URL and try again.", sender: "bot" }]);
    } finally {
      setScraping(false);
      setUrl("");
    }
  };

  // This is the common message sending logic
  const handleSendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { text: input, sender: "user" as const }; // Corrected type for sender
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    try {
      const res = await fetch(`/api/ask?q=${encodeURIComponent(userMsg.text)}`);
      const data = await res.json();
      const botMsg = { text: data.answer, sender: "bot" as const }; // Corrected type for sender
      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      console.error("An error occurred:", error);
      // Corrected type for sender
      setMessages((prev) => [...prev, { text: "Sorry, something went wrong. Please try again.", sender: "bot" }]);
    }
  };

  // The wrapper renders its children, passing all the necessary props
  return children({
    messages,
    input,
    setInput,
    handleSendMessage,
    url,
    setUrl,
    scraping,
    handleScrape,
  });
}