import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

interface TeacherProfile {
  full_name: string | null;
}

interface ClassData {
  id: string;
  title: string;
  subject: string;
  description: string | null;
  teacher_id: string;
  profiles?: TeacherProfile[] | null;
}

interface EnrollmentRow {
  class_id: string;
  classes: ClassData[] | null;
}

export default async function MyClassroom() {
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

  // 3. Fetch enrolled classes
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select(`
      class_id,
      classes (
        id,
        title,
        subject,
        description,
        teacher_id,
        profiles!classes_teacher_id_fkey (
          full_name
        )
      )
    `)
    .eq("student_id", user.id);

  const enrollmentRows = (enrollments || []) as EnrollmentRow[];
  const enrolledClasses = enrollmentRows.flatMap((e) => e.classes ?? []);

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .font-press-start { font-family: 'Press Start 2P', monospace; }
        .font-space-mono { font-family: 'Space Mono', monospace; }
        .btn-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; transition: transform 0.1s, box-shadow 0.1s; }
        .btn-retro:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0px 0px #1a1a1a; }
        .card-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; }
      `}</style>

      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#f0ebe3] border-b-[1.5px] border-[#1a1a1a] px-6 py-3">
        <div className="flex justify-between items-center">
          <span className="font-press-start text-[14px]">CALM</span>
          <span className="font-space-mono text-[11px] opacity-60">📚 MY CLASSROOM</span>
          <Link
            href="/student"
            className="font-space-mono text-[10px] opacity-60 hover:opacity-100 inline-flex items-center gap-2"
          >
            <ArrowLeft size={14} /> BACK
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-24 pb-12">
        {/* Header */}
        <div className="mb-12 border-b-[1.5px] border-[#1a1a1a] pb-6">
          <h1 className="font-press-start text-[20px] uppercase mb-2">My Classroom</h1>
          <p className="font-space-mono text-[11px] opacity-60">
            Your enrolled classes, live sessions, and faculty resources
          </p>
        </div>

        {/* My Classes Section */}
        <div className="mb-12">
          <h2 className="font-press-start text-[14px] uppercase mb-6 border-b-[1.5px] border-[#1a1a1a] pb-3">
            📖 Enrolled Classes
          </h2>

          {enrolledClasses.length === 0 ? (
            <div className="card-retro bg-white p-8 text-center">
              <p className="font-space-mono text-[11px] opacity-60 mb-4">
                You haven't joined any classes yet.
              </p>
              <Link
                href="/student"
                className="btn-retro bg-[#d4614a] text-white px-6 py-3 font-space-mono text-[10px] font-bold uppercase inline-block"
              >
                BACK TO DASHBOARD
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {enrolledClasses.map((cls) => {
                const teacherName = cls.profiles?.[0]?.full_name || "Unknown Teacher";
                return (
                  <Link
                    key={cls.id}
                    href={`/class/${cls.id}/study-room`}
                  >
                    <div className="card-retro bg-white p-6 hover:shadow-lg cursor-pointer h-full">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-press-start text-[12px] uppercase mb-1">
                            {cls.title}
                          </h3>
                          <p className="font-space-mono text-[9px] text-[#d4614a] font-bold">
                            {cls.subject}
                          </p>
                        </div>
                      </div>
                      <p className="font-space-mono text-[10px] opacity-70 mb-4">
                        {cls.description || "No description provided"}
                      </p>
                      <div className="font-space-mono text-[9px] opacity-60">
                        👨‍🏫 {teacherName}
                      </div>
                      <div className="mt-4 font-space-mono text-[9px] text-[#d4614a] font-bold">
                        → ENTER CLASS
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Class Features Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="card-retro bg-white p-4">
            <p className="font-space-mono text-[9px] font-bold uppercase opacity-60 mb-2">
              📋 Resources
            </p>
            <p className="font-space-mono text-[10px] leading-relaxed">
              Access PDFs, materials, and resources shared by your teachers.
            </p>
          </div>
          <div className="card-retro bg-white p-4">
            <p className="font-space-mono text-[9px] font-bold uppercase opacity-60 mb-2">
              💬 Live Sessions
            </p>
            <p className="font-space-mono text-[10px] leading-relaxed">
              Join live classes, ask doubts, and interact with faculty in real-time.
            </p>
          </div>
          <div className="card-retro bg-white p-4">
            <p className="font-space-mono text-[9px] font-bold uppercase opacity-60 mb-2">
              ✅ Attendance
            </p>
            <p className="font-space-mono text-[10px] leading-relaxed">
              Check in for classes and track your attendance records.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
