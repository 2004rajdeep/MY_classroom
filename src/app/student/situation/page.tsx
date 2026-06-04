import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { ArrowLeft, Lock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MySituation() {
  const supabase = await createClient();

  // 1. Resolve user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/auth/login");
  }

  // 2. Validate student role
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "student") {
    redirect("/auth/login");
  }

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .font-press-start { font-family: 'Press Start 2P', monospace; }
        .font-space-mono { font-family: 'Space Mono', monospace; }
        .card-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; }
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
      <main className="max-w-4xl mx-auto px-6 py-24 pb-12">
        {/* Header */}
        <div className="mb-12 border-b-[1.5px] border-[#1a1a1a] pb-6">
          <h1 className="font-press-start text-[20px] uppercase mb-2">My Situation</h1>
          <p className="font-space-mono text-[11px] opacity-60">
            Your learning progress, performance, and growth insights
          </p>
        </div>

        {/* Placeholder Content */}
        <div className="card-retro bg-white p-12 text-center">
          <div className="flex justify-center mb-6">
            <Lock size={64} className="text-[#d4614a] opacity-30" />
          </div>
          
          <h2 className="font-press-start text-[16px] uppercase mb-4 opacity-50">
            Coming Soon
          </h2>
          
          <p className="font-space-mono text-[11px] opacity-70 mb-8 max-w-md mx-auto leading-relaxed">
            This section is reserved for your learning analytics, progress tracking, and performance insights. We're building this for Phase 2.
          </p>

          {/* What's Coming */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="border-[1.5px] border-[#e8dcc8] p-4">
              <p className="font-space-mono text-[9px] font-bold uppercase mb-2">📈 Progress</p>
              <p className="font-space-mono text-[9px] opacity-60">Track your learning path</p>
            </div>
            <div className="border-[1.5px] border-[#e8dcc8] p-4">
              <p className="font-space-mono text-[9px] font-bold uppercase mb-2">⭐ Performance</p>
              <p className="font-space-mono text-[9px] opacity-60">View your achievements</p>
            </div>
            <div className="border-[1.5px] border-[#e8dcc8] p-4">
              <p className="font-space-mono text-[9px] font-bold uppercase mb-2">🎯 Goals</p>
              <p className="font-space-mono text-[9px] opacity-60">Set & track your goals</p>
            </div>
          </div>

          {/* Back Button */}
          <div className="mt-12">
            <Link
              href="/student"
              className="font-space-mono text-[10px] text-[#d4614a] font-bold hover:opacity-70"
            >
              ← RETURN TO DASHBOARD
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
