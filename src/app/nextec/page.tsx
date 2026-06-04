"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Press_Start_2P, Space_Mono } from "next/font/google";

const pressStart2P = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-press-start",
});

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-space-mono",
});

export default function NextecHero() {
  const [time, setTime] = useState("");

  // Live ticking JavaScript clock (HH:MM:SS format)
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, "0");
      const mins = String(now.getMinutes()).padStart(2, "0");
      const secs = String(now.getSeconds()).padStart(2, "0");
      setTime(`${hrs}:${mins}:${secs}`);
    };
    
    updateClock();
    const intervalId = setInterval(updateClock, 1000);
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className={`${pressStart2P.variable} ${spaceMono.variable} min-h-screen h-screen bg-[#f0ebe3] text-[#1a1a1a] flex flex-col justify-between overflow-hidden font-mono border-4 border-[#1a1a1a] p-4 relative`}>
      
      {/* 1. NAVBAR SECTION */}
      <nav className="w-full flex items-center justify-between border-b-2 border-[#1a1a1a] pb-4 select-none">
        
        {/* Left branding logo */}
        <div className="flex items-center gap-2">
          {/* Logo with Red L-shaped block */}
          <div className="relative flex items-center">
            <span className="font-press-start text-xs font-bold tracking-tighter uppercase">
              nexte<span className="text-[#d4614a]">c</span>
            </span>
            {/* Geometric pixel mark */}
            <div className="w-2.5 h-2.5 bg-[#d4614a] absolute -top-1 -right-3 flex">
              <div className="w-1.5 h-1.5 bg-[#f0ebe3] ml-auto mb-auto"></div>
            </div>
          </div>
        </div>

        {/* Center navigation links */}
        <div className="hidden md:flex items-center gap-8 font-space-mono text-[11px] font-bold">
          <Link href="#sluzby" className="hover:text-[#d4614a] transition-colors uppercase border-b-2 border-[#1a1a1a] flex items-center gap-1">
            SLUŽBY
            <span className="text-[7px]">▼</span>
          </Link>
          <Link href="#blog" className="hover:text-[#d4614a] transition-colors uppercase border-b-2 border-[#1a1a1a]">
            BLOG
          </Link>
        </div>

        {/* Right CTA and Lang switch */}
        <div className="flex items-center gap-6 font-space-mono text-[11px]">
          <div className="flex items-center gap-2.5 font-bold">
            <span className="text-[#d4614a] cursor-default font-extrabold border-b border-[#d4614a]">SK</span>
            <span className="text-slate-400 hover:text-[#1a1a1a] cursor-pointer">EN</span>
            <span className="text-slate-400 hover:text-[#1a1a1a] cursor-pointer">PL</span>
          </div>

          <button className="bg-[#d4614a] hover:bg-[#1a1a1a] hover:text-[#f0ebe3] text-[#f0ebe3] font-bold uppercase tracking-wider py-2.5 px-5 border-2 border-[#1a1a1a] shadow-[4px_4px_0px_0px_#1a1a1a] transition-all active:translate-x-1 active:translate-y-1 active:shadow-[0px_0px_0px_0px_#1a1a1a] hover:cursor-pointer">
            Poďme na to
          </button>
        </div>
      </nav>

      {/* 2. HERO SECTION */}
      <main className="flex-1 flex flex-col justify-center items-center py-6 text-center select-none">
        
        {/* Large Retro Heading */}
        <h1 className="font-press-start text-xl sm:text-2xl md:text-[36px] lg:text-[44px] text-[#1a1a1a] leading-[1.3] uppercase tracking-tight max-w-4xl mb-12">
          Budujeme budúcnosť <br />
          <span className="block mt-4">vášho podnikania</span>
        </h1>

        {/* SERVICE CARDS ROW */}
        <div className="w-full max-w-5xl grid grid-cols-2 md:grid-cols-4 gap-0.5 bg-[#1a1a1a] border-2 border-[#1a1a1a] shadow-[6px_6px_0px_0px_#1a1a1a]">
          
          {/* CARD 1: BRANDING */}
          <div className="bg-[#fcfbf9] text-[#1a1a1a] p-4 flex flex-col justify-between h-44 md:h-48 border-r border-[#1a1a1a] md:translate-y-0 relative group">
            <div className="font-space-mono text-[9px] font-bold text-[#1a1a1a] uppercase text-left">
              BRANDING
            </div>
            
            {/* Centered Pixel Icon */}
            <div className="my-auto flex justify-center">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="text-[#1a1a1a]">
                <rect x="8" y="8" width="8" height="8" fill="currentColor" />
                <rect x="24" y="24" width="8" height="8" fill="currentColor" />
              </svg>
            </div>

            <div className="font-space-mono text-[8px] flex items-center justify-between font-bold opacity-80 pt-2 border-t border-slate-100">
              <span>■ NXTC-24</span>
              <span>CE</span>
            </div>
          </div>

          {/* CARD 2: WEB */}
          <div className="bg-[#d4614a] text-[#1a1a1a] p-4 flex flex-col justify-between h-44 md:h-52 border-r border-[#1a1a1a] md:-translate-y-2.5 relative group">
            <div className="font-space-mono text-[9px] font-bold text-[#1a1a1a] uppercase text-left">
              WEB
            </div>

            {/* Centered Pixel Icon */}
            <div className="my-auto flex justify-center">
              <svg width="42" height="42" viewBox="0 0 40 40" fill="none" className="text-[#1a1a1a]">
                <rect x="4" y="8" width="32" height="24" stroke="currentColor" strokeWidth="2.5" />
                <rect x="8" y="14" width="6" height="6" fill="currentColor" />
                <rect x="18" y="14" width="14" height="2" fill="currentColor" />
                <rect x="18" y="20" width="10" height="2" fill="currentColor" />
              </svg>
            </div>

            <div className="font-space-mono text-[8px] flex items-center justify-between font-bold opacity-80 pt-2 border-t border-red-800/30">
              <span>■ NXTC-24</span>
              <span>CE</span>
            </div>
          </div>

          {/* CARD 3: DESKTOP APP */}
          <div className="bg-[#7ba3c4] text-[#1a1a1a] p-4 flex flex-col justify-between h-44 md:h-46 border-r border-[#1a1a1a] md:translate-y-1.5 relative group">
            <div className="font-space-mono text-[9px] font-bold text-[#1a1a1a] uppercase text-left">
              DESKTOP APP
            </div>

            {/* Centered Pixel Icon */}
            <div className="my-auto flex justify-center">
              <svg width="42" height="42" viewBox="0 0 40 40" fill="none" className="text-[#1a1a1a]">
                <rect x="6" y="8" width="28" height="20" stroke="currentColor" strokeWidth="2.5" />
                <rect x="14" y="28" width="12" height="4" fill="currentColor" />
                <rect x="18" y="24" width="4" height="4" fill="currentColor" />
              </svg>
            </div>

            <div className="font-space-mono text-[8px] flex items-center justify-between font-bold opacity-80 pt-2 border-t border-blue-900/30">
              <span>■ NXTC-24</span>
              <span>CE</span>
            </div>
          </div>

          {/* CARD 4: MOBILE APP */}
          <div className="bg-[#4ab5a8] text-[#1a1a1a] p-4 flex flex-col justify-between h-44 md:h-50 relative group">
            <div className="font-space-mono text-[9px] font-bold text-[#1a1a1a] uppercase text-left">
              MOBILE APP
            </div>

            {/* Centered Pixel Icon */}
            <div className="my-auto flex justify-center">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="text-[#1a1a1a]">
                <rect x="10" y="4" width="20" height="32" stroke="currentColor" strokeWidth="2.5" />
                <circle cx="20" cy="30" r="2.5" fill="currentColor" />
              </svg>
            </div>

            <div className="font-space-mono text-[8px] flex items-center justify-between font-bold opacity-80 pt-2 border-t border-teal-900/30">
              <span>■ NXTC-24</span>
              <span>CE</span>
            </div>
          </div>

        </div>

      </main>

      {/* 3. BOTTOM SYSTEM STATUS BAR */}
      <footer className="w-full flex items-center justify-between border-t-2 border-[#1a1a1a] pt-4 select-none font-space-mono text-[10px] font-bold">
        
        {/* Left side */}
        <div className="flex items-center gap-1.5 opacity-60">
          <span>▲</span>
          <span>SCROLL DOWN</span>
        </div>

        {/* Right side active clock */}
        <div className="flex items-center gap-4">
          <span className="opacity-80">SLOVAKIA / CET</span>
          <div className="bg-[#1a1a1a] text-[#f0ebe3] px-2.5 py-1 font-bold font-mono">
            {time || "00:00:00"}
          </div>
        </div>
      </footer>
      
    </div>
  );
}
