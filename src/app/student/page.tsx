"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { Loader2, BookOpen, BookMarked, BarChart3 } from "lucide-react";

interface Profile {
  full_name: string;
  role: "student" | "teacher";
}

export default function StudentDashboard() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    async function init() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push("/auth/login");
          return;
        }

        const { data: userProfile } = await supabase
          .from("profiles")
          .select("full_name, role")
          .eq("id", user.id)
          .single();

        if (!userProfile || userProfile.role !== "student") {
          router.push("/auth/login");
          return;
        }

        setProfile(userProfile as Profile);
        setLoading(false);
      } catch (error) {
        console.error("Auth error:", error);
        setLoading(false);
      }
    }

    init();
  }, [supabase, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .font-press-start { font-family: 'Press Start 2P', monospace; }
        .font-space-mono { font-family: 'Space Mono', monospace; }
        .card-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; transition: transform 0.1s, box-shadow 0.1s; }
        .card-retro:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0px 0px #1a1a1a; }
        .card-retro:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0px 0px #1a1a1a; }
      `}</style>

      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#f0ebe3] border-b-[1.5px] border-[#1a1a1a] px-6 py-3">
        <div className="flex justify-between items-center">
          <span className="font-press-start text-[14px]">CALM</span>
          <span className="font-space-mono text-[11px] opacity-60">DASHBOARD</span>
          <button
            onClick={() => supabase.auth.signOut().then(() => router.push("/"))}
            className="font-space-mono text-[10px] opacity-60 hover:opacity-100"
          >
            LOGOUT
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-24 pb-12">
        {/* Header */}
        <div className="mb-12 border-b-[1.5px] border-[#1a1a1a] pb-6">
          <h1 className="font-press-start text-[20px] uppercase mb-2">
            Welcome, {profile?.full_name}
          </h1>
          <p className="font-space-mono text-[11px] opacity-60">
            Select a section below to get started
          </p>
        </div>

        {/* 3 Primary Sections */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 1. My Class Room */}
          <button
            onClick={() => router.push("/student/classroom")}
            className="card-retro bg-white p-8 text-left hover:bg-[#fff8f0] cursor-pointer"
          >
            <div className="flex items-center gap-4 mb-4">
              <BookOpen size={32} className="text-[#d4614a]" />
              <span className="font-press-start text-[14px] uppercase">
                Classroom
              </span>
            </div>
            <p className="font-space-mono text-[10px] opacity-70 leading-relaxed">
              View live classes, faculty resources, and class-specific materials. Connect with your institution.
            </p>
            <div className="mt-6 font-space-mono text-[9px] text-[#d4614a] font-bold">
              → ENTER CLASSROOM
            </div>
          </button>

          {/* 2. My Study Room */}
          <button
            onClick={() => router.push("/student/study-room")}
            className="card-retro bg-white p-8 text-left hover:bg-[#fff8f0] cursor-pointer"
          >
            <div className="flex items-center gap-4 mb-4">
              <BookMarked size={32} className="text-[#d4614a]" />
              <span className="font-press-start text-[14px] uppercase">
                Study Room
              </span>
            </div>
            <p className="font-space-mono text-[10px] opacity-70 leading-relaxed">
              Your personal focused study workspace. Take notes, analyze content, and study in calm.
            </p>
            <div className="mt-6 font-space-mono text-[9px] text-[#d4614a] font-bold">
              → ENTER STUDY ROOM
            </div>
          </button>

          {/* 3. My Situation */}
          <button
            onClick={() => router.push("/student/situation")}
            className="card-retro bg-white p-8 text-left hover:bg-[#fff8f0] cursor-pointer"
          >
            <div className="flex items-center gap-4 mb-4">
              <BarChart3 size={32} className="text-[#d4614a]" />
              <span className="font-press-start text-[14px] uppercase leading-relaxed">
                My Performance Tracker
              </span>
            </div>
            <p className="font-space-mono text-[10px] opacity-70 leading-relaxed">
              Your learning progress, performance analytics, and AI-driven growth insights.
            </p>
            <div className="mt-6 font-space-mono text-[9px] text-[#d4614a] font-bold">
              → ENTER
            </div>
          </button>
        </div>

        {/* Quick Info */}
        <div className="mt-12 border-t-[1.5px] border-[#1a1a1a] pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border-[1.5px] border-[#1a1a1a] p-4">
              <p className="font-space-mono text-[9px] font-bold uppercase opacity-60 mb-2">
                📚 Need Help?
              </p>
              <p className="font-space-mono text-[10px] leading-relaxed">
                Each section has guides and help. Start with Classroom to see your courses.
              </p>
            </div>
            <div className="bg-white border-[1.5px] border-[#1a1a1a] p-4">
              <p className="font-space-mono text-[9px] font-bold uppercase opacity-60 mb-2">
                ✨ Pro Tip
              </p>
              <p className="font-space-mono text-[10px] leading-relaxed">
                Use Study Room for focused work. Use Classroom to interact with teachers.
              </p>
            </div>
            <div className="bg-white border-[1.5px] border-[#1a1a1a] p-4">
              <p className="font-space-mono text-[9px] font-bold uppercase opacity-60 mb-2">
                🎯 Goals
              </p>
              <p className="font-space-mono text-[10px] leading-relaxed">
                Complete your studies, track progress, and achieve your learning goals.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
