// src/app/embedded-chat/page.tsx
"use client";

import { useSearchParams } from "next/navigation";

export default function EmbeddedChatPage() {
  const params = useSearchParams();
  const appId = params?.get("appId") ?? "unknown";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-6">
      <div className="w-full max-w-md bg-gray-800 rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-2">Embedded Chat Preview</h1>
        <p className="text-gray-300 mb-4">App ID: <strong>{appId}</strong></p>
        <div className="bg-gray-700 rounded p-4 h-96 overflow-auto">
          <p className="text-gray-300">This is a preview placeholder for your embedded chat UI. Replace this with the actual chat iframe or chat UI that loads real conversations for <strong>{appId}</strong>.</p>
        </div>
      </div>
    </div>
  );
}
