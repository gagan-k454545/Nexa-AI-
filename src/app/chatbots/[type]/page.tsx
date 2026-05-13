"use client";

import { use } from "react";
import HardcodedChatbot from "@/components/HardcodedChatbot";
import ScrapingChatbot from "@/components/ScrapingChatbot";
import VoiceChatbot from "@/components/VoiceChatbot";
import { notFound } from "next/navigation";

const validChatbotTypes = ["hardcoded", "scraping", "voice"];

interface ChatbotPageProps {
  params: Promise<{ type: string }>;
}

export default function ChatbotPage({ params }: ChatbotPageProps) {
  const { type } = use(params);

  if (!validChatbotTypes.includes(type)) {
    notFound();
  }

  if (type === "hardcoded") return <HardcodedChatbot />;
  if (type === "scraping") return <ScrapingChatbot />;
  if (type === "voice") return <VoiceChatbot />;

  return null;
}
