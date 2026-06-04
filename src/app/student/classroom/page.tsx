"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Check } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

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

interface BrowseResponse {
  success: boolean;
  classes: ClassData[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    hasMore: boolean;
  };
}

export default function MyClassroom() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [enrolledClasses, setEnrolledClasses] = useState<ClassData[]>([]);
  const [availableClasses, setAvailableClasses] = useState<ClassData[]>([]);
  const [joiningClassId, setJoiningClassId] = useState<string | null>(null);
  const [joinedClassIds, setJoinedClassIds] = useState<Set<string>>(new Set());
  const [userId, setUserId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [browsePage, setBrowsePage] = useState(0);
  const [browseHasMore, setBrowseHasMore] = useState(false);

  // Load enrolled classes and user ID
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push("/auth/login");
          return;
        }

        setUserId(user.id);

        // Validate student role
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (!profile || profile.role !== "student") {
          router.push("/auth/login");
          return;
        }

        // Fetch enrolled classes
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
        const enrolled = enrollmentRows.flatMap((e) => e.classes ?? []);
        setEnrolledClasses(enrolled);

        // Track joined class IDs
        const joined = new Set(enrolled.map((c) => c.id));
        setJoinedClassIds(joined);

        // Load available classes (browse page)
        await loadAvailableClasses(0, joined);
      } catch (err) {
        console.error("Load data error:", err);
        setError("Failed to load classroom data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const loadAvailableClasses = async (page: number, enrolled: Set<string>) => {
    try {
      const response = await fetch(`/api/classes/browse?page=${page}`);
      if (!response.ok) {
        throw new Error("Failed to browse classes");
      }

      const data: BrowseResponse = await response.json();
      setAvailableClasses(data.classes || []);
      setBrowseHasMore(data.pagination.hasMore);
      setBrowsePage(page);
    } catch (err) {
      console.error("Browse classes error:", err);
    }
  };

  const handleJoinClass = async (classId: string) => {
    if (!userId) return;

    try {
      setJoiningClassId(classId);
      const response = await fetch("/api/enrollments/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId,
          studentId: userId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to join class");
      }

      // Update joined classes
      const newJoined = new Set(joinedClassIds);
      newJoined.add(classId);
      setJoinedClassIds(newJoined);

      // Reload enrolled classes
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
        .eq("student_id", userId);

      const enrollmentRows = (enrollments || []) as EnrollmentRow[];
      const enrolled = enrollmentRows.flatMap((e) => e.classes ?? []);
      setEnrolledClasses(enrolled);

      // Reload available classes
      await loadAvailableClasses(0, newJoined);
    } catch (err) {
      console.error("Join class error:", err);
      setError(err instanceof Error ? err.message : "Failed to join class");
    } finally {
      setJoiningClassId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .font-press-start { font-family: 'Press Start 2P', monospace; }
        .font-space-mono { font-family: 'Space Mono', monospace; }
        .btn-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; transition: transform 0.1s, box-shadow 0.1s; }
        .btn-retro:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0px 0px #1a1a1a; }
        .btn-retro:disabled { opacity: 0.6; cursor: not-allowed; }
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

        {/* Error Message */}
        {error && (
          <div className="card-retro bg-[#ffd4d4] border-[#d4614a] p-4 mb-8">
            <p className="font-space-mono text-[10px] text-[#8b3a3a]">{error}</p>
          </div>
        )}

        {/* My Classes Section */}
        <div className="mb-12">
          <h2 className="font-press-start text-[14px] uppercase mb-6 border-b-[1.5px] border-[#1a1a1a] pb-3">
            📖 Enrolled Classes
          </h2>

          {loading ? (
            <div className="card-retro bg-white p-8 text-center">
              <p className="font-space-mono text-[11px] opacity-60">Loading...</p>
            </div>
          ) : enrolledClasses.length === 0 ? (
            <div className="card-retro bg-white p-8 text-center">
              <p className="font-space-mono text-[11px] opacity-60 mb-4">
                You haven't joined any classes yet.
              </p>
              <p className="font-space-mono text-[10px] opacity-60 mb-6">
                Scroll down to browse and join available classes!
              </p>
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

        {/* Browse Classes Section */}
        {!loading && availableClasses.length > 0 && (
          <div className="mb-12 border-t-[1.5px] border-[#1a1a1a] pt-12">
            <h2 className="font-press-start text-[14px] uppercase mb-6 border-b-[1.5px] border-[#1a1a1a] pb-3">
              🔍 Browse Classes
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {availableClasses.map((cls) => {
                const teacherName = cls.profiles?.[0]?.full_name || "Unknown Teacher";
                const isJoined = joinedClassIds.has(cls.id);
                const isJoining = joiningClassId === cls.id;

                return (
                  <div
                    key={cls.id}
                    className="card-retro bg-white p-6"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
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
                    <div className="font-space-mono text-[9px] opacity-60 mb-6">
                      👨‍🏫 {teacherName}
                    </div>

                    {isJoined ? (
                      <button
                        disabled
                        className="btn-retro bg-[#90ee90] text-[#1a1a1a] px-4 py-3 font-space-mono text-[9px] font-bold uppercase w-full inline-flex items-center justify-center gap-2"
                      >
                        <Check size={12} /> JOINED
                      </button>
                    ) : (
                      <button
                        onClick={() => handleJoinClass(cls.id)}
                        disabled={isJoining}
                        className="btn-retro bg-[#d4614a] text-white px-4 py-3 font-space-mono text-[9px] font-bold uppercase w-full inline-flex items-center justify-center gap-2 hover:bg-[#c24a38]"
                      >
                        <Plus size={12} /> {isJoining ? "JOINING..." : "JOIN CLASS"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {browseHasMore && (
              <div className="mt-8 text-center">
                <button
                  onClick={() => loadAvailableClasses(browsePage + 1, joinedClassIds)}
                  className="btn-retro bg-[#d4614a] text-white px-6 py-3 font-space-mono text-[10px] font-bold uppercase"
                >
                  LOAD MORE CLASSES
                </button>
              </div>
            )}
          </div>
        )}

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
