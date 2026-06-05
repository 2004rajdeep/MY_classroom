"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Trophy, Target, TrendingUp, Cpu, Activity, BrainCircuit } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

interface Profile {
  full_name: string;
  role: "student" | "teacher";
}

const MOCK_PERFORMANCE = {
  problemsSolved: 342,
  classRank: 4,
  deptRank: 12,
  totalStudentsClass: 30,
  totalStudentsDept: 150,
  subjects: [
    { name: "Computer Science", score: 95, color: "#90ee90" },
    { name: "Science", score: 92, color: "#add8e6" },
    { name: "English", score: 88, color: "#ffd700" },
    { name: "Mathematics", score: 85, color: "#ffa07a" },
    { name: "History", score: 78, color: "#d4614a" },
  ],
  summary: "You are currently performing in the top 15% of your class. Your strengths lie heavily in technical subjects (Computer Science & Science). However, your historical timeline retention is causing a dip in your overall average.",
  aiRecommendations: [
    "Dedicate an extra 20 minutes daily to History flashcards focusing on 19th-century timelines.",
    "Your Math problem-solving speed is great, but review your Calculus fundamentals to push that 85% to a 90%.",
    "Maintain your excellent pace in Computer Science by attempting the Advanced Algorithm bonus assignments."
  ]
};

export default function MySituation() {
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
      } catch (error) {
        console.error("Init error:", error);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [supabase, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] flex items-center justify-center">
        <div className="font-space-mono text-[12px] font-bold uppercase animate-pulse">Loading Analytics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .font-press-start { font-family: 'Press Start 2P', monospace; }
        .font-space-mono { font-family: 'Space Mono', monospace; }
        .card-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; }
        .btn-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; transition: transform 0.1s, box-shadow 0.1s; }
        .btn-retro:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0px 0px #1a1a1a; }
        
        @keyframes typing {
          from { width: 0 }
          to { width: 100% }
        }
      `}</style>

      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#f0ebe3] border-b-[1.5px] border-[#1a1a1a] px-6 py-3">
        <div className="flex justify-between items-center">
          <span className="font-press-start text-[14px]">CALM</span>
          <span className="font-space-mono text-[11px] opacity-60">📊 MY SITUATION</span>
          <Link
            href="/student"
            className="font-space-mono text-[10px] opacity-60 hover:opacity-100 inline-flex items-center gap-2"
          >
            <ArrowLeft size={14} /> BACK
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-24 pb-12">
        {/* Header */}
        <div className="mb-8 border-b-[1.5px] border-[#1a1a1a] pb-6 flex justify-between items-end">
          <div>
            <h1 className="font-press-start text-[20px] uppercase mb-2">My Situation</h1>
            <p className="font-space-mono text-[11px] opacity-60">
              Student ID: {profile?.full_name.toUpperCase().replace(/\s+/g, '_')}_001 | Status: ACTIVE
            </p>
          </div>
          <div className="hidden md:flex gap-2">
            <span className="font-space-mono text-[9px] bg-[#1a1a1a] text-white px-3 py-1 uppercase">Live Data Mode</span>
          </div>
        </div>

        {/* Top Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          
          {/* Problems Solved */}
          <div className="card-retro bg-white p-6 flex flex-col justify-center items-center text-center">
            <Target size={32} className="mb-4 text-[#d4614a]" />
            <p className="font-space-mono text-[10px] font-bold uppercase opacity-60 mb-2">Problems Solved</p>
            <p className="font-press-start text-[24px]">{MOCK_PERFORMANCE.problemsSolved}</p>
          </div>

          {/* Class Rank */}
          <div className="card-retro bg-[#fff8f0] border-[#d4614a] p-6 flex flex-col justify-center items-center text-center">
            <Trophy size={32} className="mb-4 text-[#d4614a]" />
            <p className="font-space-mono text-[10px] font-bold uppercase opacity-60 mb-2 text-[#d4614a]">Class Rank</p>
            <p className="font-press-start text-[24px] text-[#d4614a]">
              #{MOCK_PERFORMANCE.classRank} <span className="text-[12px] opacity-50">/ {MOCK_PERFORMANCE.totalStudentsClass}</span>
            </p>
          </div>

          {/* Dept Rank */}
          <div className="card-retro bg-white p-6 flex flex-col justify-center items-center text-center">
            <TrendingUp size={32} className="mb-4 text-[#1a1a1a]" />
            <p className="font-space-mono text-[10px] font-bold uppercase opacity-60 mb-2">Department Rank</p>
            <p className="font-press-start text-[24px]">
              #{MOCK_PERFORMANCE.deptRank} <span className="text-[12px] opacity-50">/ {MOCK_PERFORMANCE.totalStudentsDept}</span>
            </p>
          </div>

        </div>

        {/* Performance Visualizations & AI Analysis Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          
          {/* Retro Graphs */}
          <div className="card-retro bg-white p-8">
            <div className="flex items-center gap-3 mb-6 border-b-[1.5px] border-[#1a1a1a] pb-4">
              <Activity size={18} />
              <h2 className="font-press-start text-[14px] uppercase">Performance Metrics</h2>
            </div>
            
            <div className="space-y-6">
              {MOCK_PERFORMANCE.subjects.map((subject) => (
                <div key={subject.name}>
                  <div className="flex justify-between items-end mb-2">
                    <span className="font-space-mono font-bold text-[11px] uppercase">{subject.name}</span>
                    <span className="font-space-mono text-[11px]">{subject.score}%</span>
                  </div>
                  {/* Retro Progress Bar */}
                  <div className="h-6 w-full bg-[#f0ebe3] border-[1.5px] border-[#1a1a1a] relative overflow-hidden">
                    <div 
                      className="h-full border-r-[1.5px] border-[#1a1a1a] transition-all duration-1000 ease-out"
                      style={{ 
                        width: `${subject.score}%`,
                        backgroundColor: subject.color 
                      }}
                    >
                      {/* Inner striping effect for retro vibe */}
                      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, #000 10px, #000 20px)' }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Recommendations */}
          <div className="flex flex-col gap-6">
            
            {/* Detailed Summary */}
            <div className="card-retro bg-[#1a1a1a] text-[#f0ebe3] p-6">
              <div className="flex items-center gap-3 mb-4">
                <Cpu size={18} className="text-[#90ee90]" />
                <h2 className="font-space-mono font-bold text-[12px] uppercase text-[#90ee90]">System Summary</h2>
              </div>
              <p className="font-space-mono text-[11px] leading-loose opacity-90">
                {MOCK_PERFORMANCE.summary}
              </p>
            </div>

            {/* AI Generated Recommendations */}
            <div className="card-retro bg-white p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-4 border-b-[1.5px] border-[#1a1a1a] pb-4">
                <BrainCircuit size={18} className="text-[#d4614a]" />
                <h2 className="font-press-start text-[12px] uppercase text-[#d4614a]">AI Recommendations</h2>
              </div>
              
              <div className="flex-1 space-y-4">
                {MOCK_PERFORMANCE.aiRecommendations.map((rec, index) => (
                  <div key={index} className="flex gap-3 items-start">
                    <div className="w-5 h-5 shrink-0 bg-[#f0ebe3] border-[1.5px] border-[#1a1a1a] flex items-center justify-center font-space-mono text-[9px] font-bold mt-1">
                      {index + 1}
                    </div>
                    <p className="font-space-mono text-[10px] leading-relaxed pt-1">
                      {rec}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t-[1.5px] border-[#1a1a1a] flex justify-end">
                <button className="btn-retro bg-[#d4614a] text-white px-4 py-2 font-space-mono text-[9px] font-bold uppercase">
                  Generate New Plan
                </button>
              </div>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}
