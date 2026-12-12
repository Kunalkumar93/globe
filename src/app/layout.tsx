import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "WorldSphere — Interactive 3D World Explorer",
  description:
    "Cinematic, interactive 3D world exploration platform. Explore sovereign countries, comparative statistics, geographic indicators, and cultural discovery.",
  keywords: ["3D Earth", "World Explorer", "Geography", "Countries", "Interactive Globe"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#070B14] text-[#E8EEF7] overflow-x-hidden">{children}</body>
    </html>
  );
}
