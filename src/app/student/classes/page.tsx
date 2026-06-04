import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { ClassBrowseCard } from "./ClassBrowseCard";

export const dynamic = "force-dynamic";

interface TeacherProfile {
  full_name: string | null;
}

interface EnrollmentClass {
  id: string;
  title: string;
  subject: string;
  description: string | null;
  teacher_id: string;
  profiles?: TeacherProfile[] | null;
  isLive?: boolean;
  sessionId?: string | null;
}

interface EnrollmentRow {
  class_id: string;
  classes: EnrollmentClass[] | null;
}

interface AvailableClass {
  id: string;
  title: string;
  subject: string;
  description: string | null;
  teacher_id: string;
  profiles: TeacherProfile[] | null;
}

export default async function StudentClasses() {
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

  if (!profile) {
    redirect("/auth/login");
  }

  if (profile.role !== "student") {
    redirect("/teacher/classes?error=role-mismatch");
  }

  // 3. Fetch enrollments with classes and teacher profiles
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

  // 4. Fetch live session states for these classes
  const classesWithLiveState = await Promise.all(
    enrolledClasses.map(async (c) => {
      const { data: liveSessions } = await supabase
        .from("sessions")
        .select("id")
        .eq("class_id", c.id)
        .eq("status", "live")
        .order("started_at", { ascending: false })
        .limit(1);

      const isLive = liveSessions && liveSessions.length > 0;
      const sessionId = isLive ? liveSessions[0].id : null;

      return {
        ...c,
        isLive,
        sessionId,
      };
    })
  );

  // 5. Fetch available classes for browsing
  const { data: allClasses } = await supabase
    .from("classes")
    .select(`
      id,
      title,
      subject,
      description,
      teacher_id,
      profiles!classes_teacher_id_fkey (
        full_name
      )
    `)
    .order("created_at", { ascending: false })
    .limit(6);

  const enrolledClassIds = new Set(enrolledClasses.map(c => c.id));
  const availableClasses = (allClasses || []).filter(
    cls => !enrolledClassIds.has(cls.id)
  ) as AvailableClass[];

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] flex flex-col font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .font-press-start { font-family: 'Press Start 2P', monospace; }
        .font-space-mono { font-family: 'Space Mono', monospace; }
        .btn-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; transition: transform 0.1s, box-shadow 0.1s; }
        .btn-retro:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0px 0px #1a1a1a; }
      `}</style>
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#f0ebe3] border-b-[1.5px] border-[#1a1a1a] px-6 py-3">
        <div className="flex justify-between items-center">
          <span className="font-press-start text-[14px]">CALM</span>
          <span className="font-space-mono text-[11px] opacity-60">📚 MY CLASSES</span>
          <Link href="/student/study-room" className="font-space-mono text-[10px] bg-[#d4614a] text-white px-3 py-1 border-[1.5px] border-[#1a1a1a] font-bold uppercase hover:opacity-80">
            📖 MY STUDY ROOM
          </Link>
        </div>
      </div>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-24 pb-6">
        <div className="mb-8 border-b-[1.5px] border-[#1a1a1a] pb-4">
          <h1 className="font-press-start text-[16px] uppercase mb-2">My Classes</h1>
          <p className="font-space-mono text-[11px] opacity-60">Welcome, {profile.full_name}. Select study room or join live.</p>
        </div>

        {/* ENROLLED CLASSES SECTION */}
        {classesWithLiveState.length > 0 ? (
          <div className="mb-12">
            <h2 className="font-space-mono text-[12px] font-bold uppercase mb-4 opacity-80">📚 My Study Rooms</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {classesWithLiveState.map((c) => (
                <div 
                  key={c.id} 
                  className="bg-white border-[1.5px] border-[#1a1a1a] p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3 pb-2 border-b-[1.5px] border-[#1a1a1a]">
                      <span className="font-space-mono text-label-caps text-[10px] uppercase opacity-60">{c.subject}</span>
                      {c.isLive && <span className="font-space-mono text-[9px] text-[#d4614a] font-bold animate-pulse">● LIVE</span>}
                    </div>
                    <h3 className="font-space-mono font-bold text-[12px] mb-2 uppercase">{c.title}</h3>
                    <p className="font-space-mono text-[10px] opacity-60 mb-3 line-clamp-2">{c.description || "—"}</p>
                    <div className="font-space-mono text-[9px] opacity-50">👨‍🏫 {c.profiles?.[0]?.full_name || "Teacher"}</div>
                  </div>

                  <div className="flex flex-col gap-3 mt-4 pt-3 border-t-[1.5px] border-[#1a1a1a]">
                    <Link href={`/class/${c.id}/study-room`} className="btn-retro border-[1.5px] border-[#1a1a1a] bg-white px-3 py-2 font-space-mono text-[10px] font-bold uppercase text-center">
                      Study Room
                    </Link>
                    {c.isLive && (
                      <Link href={`/class/${c.id}/live`} className="btn-retro border-[1.5px] border-[#1a1a1a] bg-[#d4614a] text-white px-3 py-2 font-space-mono text-[10px] font-bold uppercase text-center">
                        Join Live
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mb-12">
            <div className="bg-white border-[1.5px] border-[#1a1a1a] p-8 text-center max-w-md mx-auto flex flex-col items-center">
              <div className="font-press-start text-[20px] mb-4 opacity-30">🎓</div>
              <h3 className="font-space-mono font-bold text-[11px] mb-2 uppercase">Getting Started</h3>
              <p className="font-space-mono text-[10px] opacity-60 leading-relaxed">
                You haven&apos;t joined any classes yet. Browse available classes below and join one!
              </p>
            </div>
          </div>
        )}

        {/* AVAILABLE CLASSES SECTION */}
        {availableClasses.length > 0 && (
          <div className="border-t-[1.5px] border-[#1a1a1a] pt-8">
            <h2 className="font-space-mono text-[12px] font-bold uppercase mb-4 opacity-80">🔍 Browse Classes</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {availableClasses.map((c) => (
                <ClassBrowseCard 
                  key={c.id} 
                  classData={c} 
                  studentId={user.id}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
