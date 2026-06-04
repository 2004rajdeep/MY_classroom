"use client";

import Link from "next/link";
import { RetroTopBar } from "@/components/RetroTopBar";
import { RetroBottomBar } from "@/components/RetroBottomBar";
import { RetroFeatureCard } from "@/components/RetroFeatureCard";
import { RetroButton } from "@/components/RetroButton";

export default function RetroLandingPage() {
  // Feature cards data
  const features = [
    {
      number: "01",
      title: "Distraction-Free",
      icon: "📚",
      bgColor: "white" as const,
      height: "full" as const,
    },
    {
      number: "02",
      title: "Study Room",
      icon: "🎓",
      bgColor: "red" as const,
      height: "110" as const,
      stagger: true,
    },
    {
      number: "03",
      title: "AI Tutor",
      icon: "🤖",
      bgColor: "blue" as const,
      height: "95" as const,
    },
    {
      number: "04",
      title: "Focus Mode",
      icon: "⚡",
      bgColor: "teal" as const,
      height: "105" as const,
    },
  ];

  return (
    <div className="min-h-screen bg-surface-cream text-black selection:bg-nxt-red selection:text-white overflow-hidden">
      {/* Tailwind CSS imports */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        
        body {
          font-family: 'Space Mono', monospace;
        }

        .font-press-start {
          font-family: 'Press Start 2P', monospace;
        }

        .font-space-mono {
          font-family: 'Space Mono', monospace;
        }

        .text-headline-sm {
          font-size: 14px;
          line-height: 1.4;
        }

        .text-headline-xl {
          font-size: 48px;
          line-height: 1.1;
          letter-spacing: -0.04em;
        }

        .text-headline-lg {
          font-size: 32px;
          line-height: 1.2;
        }

        .text-nav-link {
          font-size: 13px;
          line-height: 1;
        }

        .text-label-caps {
          font-size: 11px;
          line-height: 1.2;
          letter-spacing: 0.1em;
          font-weight: 700;
        }

        .hero-card {
          transition: transform 0.3s ease, box-shadow 0.2s ease;
        }

        .hero-card:hover {
          transform: translateY(-4px);
          box-shadow: 2px 2px 8px rgba(0, 0, 0, 0.1);
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }

        .animate-bounce {
          animation: bounce 1s infinite;
        }
      `}</style>

      {/* Top Navigation */}
      <RetroTopBar
        logo="CALM LEARNROOM"
        rightContent={
          <Link href="/auth/login">
            <RetroButton variant="primary" className="text-[12px] px-4 py-2">
              ENTER
            </RetroButton>
          </Link>
        }
      />

      {/* Main Content */}
      <main className="flex flex-col justify-center items-center px-[16px] md:px-[48px] pt-[100px] pb-[80px] min-h-screen">
        {/* Hero Headline */}
        <div className="text-center mb-16 max-w-5xl">
          <h1 className="font-press-start text-[24px] md:text-headline-xl uppercase leading-tight mb-6 tracking-tight">
            Study Focused<br />
            Learn Better
          </h1>
          <p className="font-space-mono text-[14px] md:text-body-md leading-relaxed opacity-70 max-w-2xl mx-auto">
            Enter your personal study room. No distractions. No tabs. Just you,
            your class, and AI-powered learning.
          </p>
        </div>

        {/* Feature Cards - Bento Layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 w-full h-[320px] md:h-[400px] items-end gap-[2px] mb-12">
          {features.map((feature, idx) => (
            <RetroFeatureCard
              key={idx}
              number={feature.number}
              title={feature.title}
              icon={feature.icon}
              bgColor={feature.bgColor}
              height={feature.height}
              stagger={feature.stagger}
            />
          ))}
        </div>

        {/* CTA Group */}
        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <Link href="/auth/signup">
            <RetroButton variant="primary" className="text-[13px]">
              Get Started
            </RetroButton>
          </Link>
          <Link href="/nextec">
            <RetroButton variant="secondary" className="text-[13px]">
              Explore Design
            </RetroButton>
          </Link>
        </div>
      </main>

      {/* Bottom Status Bar */}
      <RetroBottomBar
        leftLabel="ENTER STUDY MODE"
        location="DIGITAL CLASSROOM"
        showClock
      />
    </div>
  );
}
