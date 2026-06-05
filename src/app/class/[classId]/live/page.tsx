"use client";

import { useEffect, useState, useRef, use } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Loader2 } from "lucide-react";

interface Profile {
  full_name: string;
  role: "student" | "teacher";
}

interface Message {
  id: string;
  message_text: string;
  created_at: string;
  sender_id: string;
  profiles: {
    full_name: string;
    role: "student" | "teacher";
  };
}

interface PresentStudent {
  id: string;
  marked_at: string;
  profiles?: {
    full_name: string;
  }[] | null;
}

export default function LiveClassroom({ params: paramsPromise }: { params: Promise<{ classId: string }> }) {
  const params = use(paramsPromise);
  const classId = params.classId;
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [classTitle, setClassTitle] = useState("");
  const [classSubject, setClassSubject] = useState("");

  // Live session state
  const [isLive, setIsLive] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionLoading, setSessionLoading] = useState(false);

  // Student Attendance State
  const [isPresent, setIsPresent] = useState(false);
  const [attendanceLoading, setAttendanceLoading] = useState(false);

  // Teacher Attendance/Participant State
  const [presentStudents, setPresentStudents] = useState<PresentStudent[]>([]);

  // Chat State
  const [messages, setMessages] = useState<Message[]>([]);
  const [typedMessage, setTypedMessage] = useState("");
  const [sendLoading, setSendLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const getErrorMessage = (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback;

  // Load chat messages
  async function loadMessages(sessId: string) {
    try {
      const res = await fetch(`/api/chat?sessionId=${sessId}&classId=${classId}`);
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error("Failed to load chat messages:", err);
    }
  }

  // Fetch Teacher Checked-In Students
  async function fetchPresentStudents(sessId: string) {
    const { data } = await supabase
      .from("attendance")
      .select(`
        id,
        marked_at,
        profiles!attendance_student_id_fkey (
          full_name
        )
      `)
      .eq("session_id", sessId)
      .order("marked_at", { ascending: false });

    if (data) {
      setPresentStudents((data ?? []) as PresentStudent[]);
    }
  }

  // Check current session state
  async function checkSessionStatus(userId: string, userRole: string) {
    try {
      const res = await fetch(`/api/session?classId=${classId}`);
      const data = await res.json();

      if (data.isLive) {
        setIsLive(true);
        setSessionId(data.sessionId);

        // Load messages
        await loadMessages(data.sessionId);

        // If student, check if they checked in already
        if (userRole === "student") {
          const { data: att } = await supabase
            .from("attendance")
            .select("id")
            .eq("session_id", data.sessionId)
            .eq("student_id", userId)
            .single();

          if (att) {
            setIsPresent(true);
          }
        } else {
          // If teacher, fetch checked-in students list
          await fetchPresentStudents(data.sessionId);
        }
      } else {
        setIsLive(false);
        setSessionId(null);
        setMessages([]);
        setPresentStudents([]);
      }
    } catch (err) {
      console.error("Failed to fetch session status:", err);
    }
  }

  // 1. Initial Load & Data Initialization
  useEffect(() => {
    async function init() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch User Profile
        const { data: userProfile } = await supabase
          .from("profiles")
          .select("full_name, role")
          .eq("id", user.id)
          .single();

        if (!userProfile) return;

        setProfile({
          full_name: userProfile.full_name,
          role: userProfile.role as "student" | "teacher",
        });

        // Fetch Class Info
        const { data: classObj } = await supabase
          .from("classes")
          .select("title, subject")
          .eq("id", classId)
          .single();

        if (!classObj) return;

        setClassTitle(classObj.title);
        setClassSubject(classObj.subject);

        // Fetch Live Session Status
        await checkSessionStatus(user.id, userProfile.role);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [supabase, classId]);

  // 2. Short Polling Loop (3 seconds interval)
  useEffect(() => {
    if (!sessionId || !profile) return;

    const intervalId = setInterval(() => {
      // Pause polling if user minimized the tab to conserve bandwidth
      if (document.hidden) return;

      loadMessages(sessionId);
      if (profile.role === "teacher") {
        fetchPresentStudents(sessionId);
      }
    }, 3000);

    return () => clearInterval(intervalId);
  }, [sessionId, profile]);

  // Scroll to chat bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mark Attendance (Student)
  const handleMarkPresent = async () => {
    if (!sessionId) return;
    setAttendanceLoading(true);

    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, classId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to mark attendance.");
      }

      setIsPresent(true);
    } catch (err: unknown) {
      alert(getErrorMessage(err, "Could not complete check-in."));
    } finally {
      setAttendanceLoading(false);
    }
  };

  // Start Class Session (Teacher)
  const handleStartSession = async () => {
    setSessionLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("sessions")
        .insert({
          class_id: classId,
          started_by: user.id,
          status: "live",
        })
        .select()
        .single();

      if (error) throw error;

      setIsLive(true);
      setSessionId(data.id);
      await loadMessages(data.id);
      await fetchPresentStudents(data.id);
    } catch (err: unknown) {
      alert(getErrorMessage(err, "Failed to start live session."));
    } finally {
      setSessionLoading(false);
    }
  };

  // End Class Session (Teacher)
  const handleEndSession = async () => {
    if (!sessionId) return;
    if (!confirm("Are you sure you want to end this live session? Attendance and doubts chat will close.")) return;

    setSessionLoading(true);
    try {
      const { error } = await supabase
        .from("sessions")
        .update({
          status: "ended",
          ended_at: new Date().toISOString(),
        })
        .eq("id", sessionId);

      if (error) throw error;

      setIsLive(false);
      setSessionId(null);
      setMessages([]);
      setPresentStudents([]);
      setIsPresent(false);
    } catch (err: unknown) {
      alert(getErrorMessage(err, "Failed to end live session."));
    } finally {
      setSessionLoading(false);
    }
  };

  // Send Chat message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim() || !sessionId || sendLoading) return;

    setSendLoading(true);
    setChatError("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          classId,
          messageText: typedMessage.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send message.");
      }

      setMessages((prev) => [...prev, data.message]);
      setTypedMessage("");
    } catch (err: unknown) {
      setChatError(getErrorMessage(err, "Failed to transmit message."));
    } finally {
      setSendLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] flex flex-col">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .font-press-start { font-family: 'Press Start 2P', monospace; }
        .font-space-mono { font-family: 'Space Mono', monospace; }
        .btn-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; transition: transform 0.1s, box-shadow 0.1s; }
        .btn-retro:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0px 0px #1a1a1a; }
        .btn-retro:disabled { opacity: 0.6; cursor: not-allowed; }
        .text-label-caps { font-size: 10px; line-height: 1.2; letter-spacing: 0.1em; font-weight: 700; }
      `}</style>

      <div className="fixed top-0 left-0 right-0 z-50 bg-[#f0ebe3] border-b-[1.5px] border-[#1a1a1a] px-6 py-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push(profile?.role === "student" ? "/student/classroom" : "/teacher/classes")} className="font-space-mono text-[14px]">←</button>
            <div className="flex flex-col gap-0.5">
              <span className="font-space-mono text-[9px] opacity-40 uppercase">{classSubject}</span>
              <span className="font-press-start text-[12px]">{classTitle}</span>
            </div>
          </div>

          {profile?.role === "teacher" && (
            <button onClick={isLive ? handleEndSession : handleStartSession} disabled={sessionLoading} className={`btn-retro border-[1.5px] border-[#1a1a1a] px-3 py-2 font-space-mono text-[10px] font-bold uppercase ${isLive ? "bg-[#d4614a] text-white" : "bg-[#4ab5a8] text-white"}`}>
              {sessionLoading ? "..." : isLive ? "END" : "START"}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#d4614a]" />
          <span className="font-space-mono text-[10px]">ENTERING...</span>
        </div>
      ) : (
        <div className="flex-1 max-w-5xl w-full mx-auto px-6 py-24 pb-6">
          {!isLive ? (
            <div className="bg-white border-[1.5px] border-[#1a1a1a] p-8 text-center max-w-md mx-auto flex flex-col items-center">
              <div className="font-press-start text-[20px] mb-4 opacity-30">●</div>
              <h3 className="font-space-mono font-bold text-[11px] mb-2 uppercase">Offline</h3>
              <p className="font-space-mono text-[10px] opacity-60 leading-relaxed">
                {profile?.role === "student" ? "Waiting for teacher to go live..." : "Click START above to begin session."}
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-4 flex-1 h-[calc(100vh-140px)]">
              <div className="md:col-span-1 bg-white border-[1.5px] border-[#1a1a1a] p-3 flex flex-col overflow-hidden">
                <div className="border-b-[1.5px] border-[#1a1a1a] pb-2 mb-3">
                  <h3 className="font-space-mono text-label-caps text-[10px] uppercase">📊 Attendance</h3>
                </div>

                {profile?.role === "student" ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
                    {isPresent ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="font-press-start text-[16px] text-[#4ab5a8]">✓</div>
                        <div>
                          <p className="font-space-mono font-bold text-[10px]">PRESENT</p>
                          <p className="font-space-mono text-[9px] opacity-60 mt-1">Attendance marked</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3 w-full">
                        <p className="font-space-mono text-[9px] opacity-60">Check in for this session</p>
                        <button onClick={handleMarkPresent} disabled={attendanceLoading} className="btn-retro w-full border-[1.5px] border-[#1a1a1a] bg-[#4ab5a8] text-white py-2 font-space-mono text-[10px] font-bold uppercase">
                          {attendanceLoading ? "..." : "Mark Present"}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto space-y-2">
                    <div className="font-space-mono text-[9px] opacity-40 uppercase pb-2 border-b-[1.5px] border-[#1a1a1a] mb-2">
                      {presentStudents.length} Students
                    </div>
                    {presentStudents.length === 0 ? (
                      <div className="text-center py-6 font-space-mono text-[9px] opacity-40">No check-ins</div>
                    ) : (
                      presentStudents.map((stud) => (
                        <div key={stud.id} className="border-[1.5px] border-[#1a1a1a] bg-[#f0ebe3] p-2 font-space-mono text-[9px]">
                          <div className="font-bold truncate">{stud.profiles?.[0]?.full_name || "Student"}</div>
                          <div className="opacity-50 text-[8px]">{new Date(stud.marked_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="md:col-span-2 bg-white border-[1.5px] border-[#1a1a1a] flex flex-col overflow-hidden">
                <div className="border-b-[1.5px] border-[#1a1a1a] px-3 py-2 bg-[#f0ebe3] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-press-start text-[10px] text-[#d4614a]">●</span>
                    <span className="font-space-mono text-label-caps text-[10px] uppercase">Live Chat</span>
                  </div>
                  <span className="font-space-mono text-[9px] opacity-60">{messages.length} msg</span>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-[#f0ebe3]">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center py-12 text-center">
                      <div className="font-press-start text-[14px] mb-2 opacity-30">...</div>
                      <span className="font-space-mono text-[9px] opacity-60 max-w-[150px]">No messages yet</span>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isTeacher = msg.profiles.role === "teacher";
                      return (
                        <div key={msg.id} className={`border-[1.5px] border-[#1a1a1a] p-2 ${isTeacher ? "bg-[#7ba3c4] text-white" : "bg-white"}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-space-mono text-[9px] font-bold truncate">{msg.profiles.full_name}</span>
                            <span className="font-space-mono text-[8px] opacity-60">{msg.profiles.role}</span>
                          </div>
                          <p className="font-space-mono text-[10px] leading-relaxed mb-1">{msg.message_text}</p>
                          <span className="font-space-mono text-[8px] opacity-50">{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatBottomRef}></div>
                </div>

                <div className="p-3 border-t-[1.5px] border-[#1a1a1a] bg-white">
                  {chatError && <p className="font-space-mono text-[9px] text-[#d4614a] mb-2">✗ {chatError}</p>}
                  <form onSubmit={handleSendMessage} className="flex gap-3">
                    <input type="text" placeholder="Message..." value={typedMessage} onChange={(e) => setTypedMessage(e.target.value)} className="flex-1 px-2 py-2 border-[1.5px] border-[#1a1a1a] focus:outline-none bg-white font-space-mono text-[10px]" />
                    <button type="submit" disabled={!typedMessage.trim() || sendLoading} className="btn-retro border-[1.5px] border-[#1a1a1a] bg-[#d4614a] text-white px-3 py-2 font-space-mono text-[10px] font-bold">
                      {sendLoading ? "→" : "→"}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
