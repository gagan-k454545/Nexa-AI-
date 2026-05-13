"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function ThemeSwitcher() {
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const currentTheme = theme === "system" ? systemTheme : theme;

  return (
    <div className="flex gap-2 items-center">
      <button
        onClick={() => setTheme("light")}
        className={`px-3 py-1 rounded ${
          currentTheme === "light"
            ? "bg-gray-300 text-black"
            : "bg-gray-100 dark:bg-gray-700"
        }`}
      >
        🌞 Light
      </button>
      <button
        onClick={() => setTheme("dark")}
        className={`px-3 py-1 rounded ${
          currentTheme === "dark"
            ? "bg-gray-700 text-white"
            : "bg-gray-200 dark:bg-gray-600"
        }`}
      >
        🌙 Dark
      </button>
      <button
        onClick={() => setTheme("system")}
        className={`px-3 py-1 rounded ${
          theme === "system"
            ? "bg-blue-500 text-white"
            : "bg-gray-200 dark:bg-gray-600"
        }`}
      >
        🖥 System
      </button>
    </div>
  );
}
