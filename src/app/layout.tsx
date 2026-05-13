import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ScrollToTopButton from "@/components/common/scroll-to-top";
import { ThemeProvider } from "next-themes";
import { Toaster } from 'react-hot-toast';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nexa AI – Advanced AI Tools for Everyone",
  description: "Nexa AI makes advanced artificial intelligence smarter, simpler and accessible for everyone. Explore AI chatbots, voice assistants, career tools and more.",
  keywords: "AI chatbot, voice assistant, career AI, website chatbot, Nexa AI",
  openGraph: {
    title: "Nexa AI – Advanced AI Tools for Everyone",
    description: "AI-powered chatbots, voice assistants, and career tools.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <ScrollToTopButton />
          {children}
          <Toaster position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
