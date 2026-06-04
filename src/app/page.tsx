"use client";

import Link from "next/link";
import { RetroTopBar } from "@/components/RetroTopBar";
import { RetroBottomBar } from "@/components/RetroBottomBar";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] overflow-hidden">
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

        .btn-retro {
          border: 1.5px solid #1a1a1a;
          box-shadow: 4px 4px 0px 0px #1a1a1a;
          transition: transform 0.1s, box-shadow 0.1s;
        }

        .btn-retro:active {
          transform: translate(2px, 2px);
          box-shadow: 2px 2px 0px 0px #1a1a1a;
        }

        .card-retro {
          border: 1.5px solid #1a1a1a;
        }
      `}</style>

      {/* Top Navigation */}
      <RetroTopBar
        logo="CALM"
        rightContent={
          <Link href="/auth/login">
            <button className="btn-retro bg-[#d4614a] text-white px-4 py-2 font-space-mono text-[11px] font-bold uppercase">
              ENTER
            </button>
          </Link>
        }
      />

      {/* Main Content */}
      <main className="flex flex-col justify-center items-center px-6 md:px-12 pt-28 pb-24 min-h-screen">
        {/* Hero Section */}
        <div className="text-center mb-20 max-w-4xl">
          <h1 className="font-press-start text-[20px] md:text-[36px] uppercase leading-tight mb-6 tracking-tight text-[#1a1a1a]">
            Study Focused<br />
            Learn Better
          </h1>
          <p className="font-space-mono text-[12px] md:text-[13px] leading-relaxed text-[#1a1a1a] max-w-2xl mx-auto mb-8">
            One distraction-free study room. Upload resources. Take notes. Get AI help. All in one place.
          </p>
        </div>

        {/* Three Key Features - Spaced Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mb-16">
          {/* Card 1: Study Room */}
          <div className="card-retro bg-white p-8 flex flex-col justify-between h-64">
            <div>
              <div className="font-space-mono text-[11px] uppercase opacity-60 mb-3">01 / STUDY</div>
              <h3 className="font-press-start text-[14px] uppercase mb-4 text-[#1a1a1a]">Your Room</h3>
              <p className="font-space-mono text-[11px] text-[#1a1a1a] leading-relaxed">
                Personal study space. Upload PDFs, take notes, track progress. Everything saved in cloud.
              </p>
            </div>
            <div className="font-space-mono text-[9px] opacity-40">→ Learn Calmly</div>
          </div>

          {/* Card 2: Live Class */}
          <div className="card-retro bg-[#d4614a] text-white p-8 flex flex-col justify-between h-64">
            <div>
              <div className="font-space-mono text-[11px] uppercase opacity-80 mb-3">02 / LIVE</div>
              <h3 className="font-press-start text-[14px] uppercase mb-4">Class Room</h3>
              <p className="font-space-mono text-[11px] leading-relaxed">
                Join live sessions. Mark attendance. Ask doubts. Chat with teacher and classmates.
              </p>
            </div>
            <div className="font-space-mono text-[9px] opacity-60">● Go Live</div>
          </div>

          {/* Card 3: AI Help */}
          <div className="card-retro bg-[#7ba3c4] text-white p-8 flex flex-col justify-between h-64">
            <div>
              <div className="font-space-mono text-[11px] uppercase opacity-80 mb-3">03 / AI</div>
              <h3 className="font-press-start text-[14px] uppercase mb-4">Tutor</h3>
              <p className="font-space-mono text-[11px] leading-relaxed">
                Get instant explanations. Visualize problems. Multi-language support. Phase-2 coming.
              </p>
            </div>
            <div className="font-space-mono text-[9px] opacity-60">→ Soon</div>
          </div>
        </div>

        {/* Call-to-Action */}
        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <Link href="/auth/signup">
            <button className="btn-retro bg-[#4ab5a8] text-white px-6 py-3 font-space-mono text-[12px] font-bold uppercase">
              Get Started
            </button>
          </Link>
          <Link href="/auth/login">
            <button className="btn-retro bg-white text-[#1a1a1a] border-[1.5px] border-[#1a1a1a] px-6 py-3 font-space-mono text-[12px] font-bold uppercase">
              Sign In
            </button>
          </Link>
        </div>

        {/* Optional: Demo Accounts Info */}
        <div className="card-retro bg-[#f0ebe3] border-[1.5px] border-[#1a1a1a] p-4 mt-12 max-w-sm text-center">
          <div className="font-space-mono text-[10px] uppercase opacity-60 mb-2">Demo Accounts</div>
          <div className="font-space-mono text-[10px] text-[#1a1a1a]">
            <p>📚 Student: student@calmlearn.com</p>
            <p>👨‍🏫 Teacher: teacher@calmlearn.com</p>
            <p className="opacity-60 text-[9px] mt-2">Password: password123</p>
          </div>
        </div>
      </main>

      {/* Bottom Status Bar */}
      <RetroBottomBar
        leftLabel="BEGIN LEARNING"
        location="CALM LEARNROOM"
        showClock
      />
    </div>
  );
}
