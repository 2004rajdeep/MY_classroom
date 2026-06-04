"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { ArrowRight, Loader2 } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      // 1. Sign in with password
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        throw new Error(authError.message);
      }

      if (!authData.user) {
        throw new Error("No user profile initialized.");
      }

      // 2. Fetch profile role
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
        .single();

      if (profileError || !profile) {
        throw new Error("User profile records not found. Contact administrator.");
      }

      // 3. Redirect based on role
      if (profile.role === "student") {
        router.push("/student/classes");
      } else if (profile.role === "teacher") {
        router.push("/teacher/classes");
      } else {
        throw new Error("Invalid account role assigned.");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred during login.";
      setErrorMsg(message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] flex flex-col items-center justify-center px-4 py-12">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        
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

        .btn-retro:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .text-label-caps {
          font-size: 11px;
          line-height: 1.2;
          letter-spacing: 0.1em;
          font-weight: 700;
        }
      `}</style>

      <div className="w-full max-w-md bg-white border-[1.5px] border-[#1a1a1a] p-6 md:p-8">
        {/* Branding header */}
        <div className="flex flex-col items-center text-center mb-6 border-b-[1.5px] border-[#1a1a1a] pb-4">
          <Link href="/" className="inline-flex items-center gap-2 mb-3">
            <div className="font-press-start text-[12px]">⚡</div>
            <span className="font-space-mono font-bold text-[12px] uppercase">Calm Learn</span>
          </Link>
          <h2 className="font-press-start text-[14px] uppercase mt-2">Sign In</h2>
          <p className="font-space-mono text-[10px] opacity-50 mt-1 uppercase">Enter your credentials</p>
        </div>

        {errorMsg && (
          <div className="bg-[#d4614a] border-[1.5px] border-[#1a1a1a] text-white text-[10px] px-3 py-2 mb-4 font-space-mono">
            ✗ {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="font-space-mono text-label-caps text-[11px] uppercase text-[#1a1a1a] mb-2 block font-bold">
              Email
            </label>
            <input
              type="email"
              required
              placeholder="user@calmlearn.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border-[1.5px] border-[#1a1a1a] focus:outline-none bg-white font-space-mono text-[11px] text-[#1a1a1a]"
            />
          </div>

          <div>
            <label className="font-space-mono text-label-caps text-[11px] uppercase text-[#1a1a1a] mb-2 block font-bold">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border-[1.5px] border-[#1a1a1a] focus:outline-none bg-white font-space-mono text-[11px] text-[#1a1a1a]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-retro bg-[#d4614a] text-white border-[1.5px] border-[#1a1a1a] py-3 flex items-center justify-center gap-2 font-space-mono text-[11px] font-bold uppercase"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                ...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="border-t-[1.5px] border-[#1a1a1a] mt-6 pt-4 text-center font-space-mono text-[10px]">
          New? 
          <Link href="/auth/signup" className="text-[#d4614a] font-bold ml-1 uppercase">
            Sign Up
          </Link>
        </div>
      </div>

      {/* Seed Accounts Info Panel */}
      <div className="w-full max-w-md bg-[#7ba3c4] text-white border-[1.5px] border-[#1a1a1a] p-4 mt-4 font-space-mono text-[10px]">
        <div className="font-bold text-label-caps uppercase mb-2">💡 Demo Accounts</div>
        <div className="space-y-1 text-[9px] opacity-90">
          <p>🧑‍🏫 teacher@calmlearn.com / password123</p>
          <p>🧑‍🎓 student@calmlearn.com / password123</p>
        </div>
      </div>
    </div>
  );
}
