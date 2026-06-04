"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { GraduationCap, LogOut, User, Loader2 } from "lucide-react";

interface Profile {
  full_name: string;
  role: "student" | "teacher";
}

export default function CalmNavbar() {
  const router = useRouter();
  const supabase = createClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .single();

      if (data) {
        setProfile({
          full_name: data.full_name,
          role: data.role as "student" | "teacher",
        });
      }
      setLoading(false);
    }

    loadProfile();
  }, [supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <header className="border-b border-slate-200 bg-white shadow-sm">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Branding */}
        <Link 
          href={profile ? (profile.role === "student" ? "/student/classes" : "/teacher/classes") : "/"} 
          className="flex items-center gap-2 group"
        >
          <div className="w-8 h-8 rounded-lg bg-teal-600 group-hover:bg-teal-700 flex items-center justify-center transition-all">
            <GraduationCap className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-slate-900 tracking-tight text-base">Calm LearnRoom</span>
        </Link>

        {/* User Info / Sign Out */}
        <div className="flex items-center gap-4">
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
          ) : profile ? (
            <>
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-sm font-semibold text-slate-800 leading-tight">
                  {profile.full_name}
                </span>
                <span className="text-[10px] text-slate-400 capitalize">
                  {profile.role} account
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 sm:hidden">
                <User className="w-4 h-4" />
              </div>
              
              <div className="w-px h-6 bg-slate-200"></div>

              <button
                onClick={handleSignOut}
                title="Sign Out"
                className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm font-medium transition-colors hover:cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <Link 
              href="/auth/login" 
              className="text-sm font-medium text-teal-600 hover:underline"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
