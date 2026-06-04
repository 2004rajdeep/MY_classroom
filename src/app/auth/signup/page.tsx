"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { ArrowRight, Loader2 } from "lucide-react";

export default function Signup() {
  const router = useRouter();
  const supabase = createClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      if (password.length < 6) {
        throw new Error("Password must be at least 6 characters.");
      }

      // 1. Sign up user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (authError) {
        throw new Error(authError.message);
      }

      if (!authData.user) {
        throw new Error("Registration failed. Please check your credentials.");
      }

      // 2. Insert profile record in database
      const { error: profileError } = await supabase.from("profiles").insert({
        id: authData.user.id,
        full_name: fullName,
        role: role,
      });

      if (profileError) {
        throw new Error(`Profile initialization failed: ${profileError.message}`);
      }

      // 3. Auto-enroll student if applicable
      if (role === "student") {
        try {
          await fetch("/api/enrollments/auto-enroll", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ studentId: authData.user.id }),
          });
        } catch (enrollError) {
          console.warn("Auto-enroll failed:", enrollError);
          // Continue anyway - enrollment failure shouldn't block signup
        }
      }

      // 4. Auto-redirect based on role
      if (role === "student") {
        router.push("/student/classes");
      } else {
        router.push("/teacher/classes");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred during registration.";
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
          <h2 className="font-press-start text-[14px] uppercase mt-2">Sign Up</h2>
          <p className="font-space-mono text-[10px] opacity-50 mt-1 uppercase">Create your account</p>
        </div>

        {errorMsg && (
          <div className="bg-[#d4614a] border-[1.5px] border-[#1a1a1a] text-white text-[10px] px-3 py-2 mb-4 font-space-mono">
            ✗ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-5">
          <div>
            <label className="font-space-mono text-label-caps text-[11px] uppercase text-[#1a1a1a] mb-2 block font-bold">
              Full Name
            </label>
            <input
              type="text"
              required
              placeholder="Sam Student"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 border-[1.5px] border-[#1a1a1a] focus:outline-none bg-white font-space-mono text-[11px] text-[#1a1a1a]"
            />
          </div>

          <div>
            <label className="font-space-mono text-label-caps text-[11px] uppercase text-[#1a1a1a] mb-2 block font-bold">
              Email
            </label>
            <input
              type="email"
              required
              placeholder="sam@school.com"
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
              placeholder="Min. 6 chars"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border-[1.5px] border-[#1a1a1a] focus:outline-none bg-white font-space-mono text-[11px] text-[#1a1a1a]"
            />
          </div>

          <div>
            <label className="font-space-mono text-label-caps text-[11px] uppercase text-[#1a1a1a] mb-3 block font-bold">
              I am a...
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`btn-retro py-2 px-3 border-[1.5px] font-space-mono text-[10px] font-bold uppercase transition-all ${
                  role === "student"
                    ? "border-[#d4614a] bg-[#d4614a] text-white"
                    : "border-[#1a1a1a] bg-white text-[#1a1a1a]"
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => setRole("teacher")}
                className={`btn-retro py-2 px-3 border-[1.5px] font-space-mono text-[10px] font-bold uppercase transition-all ${
                  role === "teacher"
                    ? "border-[#7ba3c4] bg-[#7ba3c4] text-white"
                    : "border-[#1a1a1a] bg-white text-[#1a1a1a]"
                }`}
              >
                Teacher
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-retro bg-[#4ab5a8] text-white border-[1.5px] border-[#1a1a1a] py-3 flex items-center justify-center gap-2 font-space-mono text-[11px] font-bold uppercase mt-4"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                ...
              </>
            ) : (
              <>
                Create Account
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="border-t-[1.5px] border-[#1a1a1a] mt-5 pt-4 text-center font-space-mono text-[10px]">
          Already registered?
          <Link href="/auth/login" className="text-[#d4614a] font-bold ml-1 uppercase">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
