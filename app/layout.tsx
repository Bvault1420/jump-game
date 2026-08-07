import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JumpGame — TikTok for Mini-Games",
  description: "Discover, create, and play bite-sized games in a scrollable feed.",
};

/**
 * Root layout wraps every page.
 * Includes the Navbar and a centered content container with safe padding
 * for mobile bottom nav and desktop top nav.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="de"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100 font-sans">
        <Navbar />

        {/* Main content area — padding accounts for fixed nav bars */}
        <main className="flex-1 mx-auto w-full max-w-5xl px-4 pt-6 pb-24 md:pt-20 md:pb-8">
          {children}
        </main>
      </body>
    </html>
  );
}
