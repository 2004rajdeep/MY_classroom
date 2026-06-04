import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Calm LearnRoom — A Quiet Digital Classroom",
  description:
    "A distraction-free, beginner-first digital learning environment for school and college students, rural communities, and first-time learners.",
  keywords: ["learning", "classroom", "education", "study", "calm", "beginner"],
  authors: [{ name: "Calm LearnRoom" }],
  openGraph: {
    title: "Calm LearnRoom",
    description: "A quiet, distraction-free digital classroom built for real learners.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
