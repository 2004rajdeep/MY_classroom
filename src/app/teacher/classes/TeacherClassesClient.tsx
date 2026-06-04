"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

interface ClassItem {
  id: string;
  title: string;
  subject: string;
  description: string | null;
  created_at: string;
  isLive?: boolean;
  sessionId?: string | null;
}

interface TeacherClassesClientProps {
  initialClasses: ClassItem[];
  teacherName: string;
  teacherId: string;
}

export default function TeacherClassesClient({ initialClasses, teacherName, teacherId }: TeacherClassesClientProps) {
  const supabase = createClient();

  const [classes, setClasses] = useState<ClassItem[]>(initialClasses);
  const getErrorMessage = (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback;

  // Dialog State
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Math");
  const [description, setDescription] = useState("");
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");

  // Handle Class Creation
  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError("");

    try {
      if (!title.trim() || !subject.trim()) {
        throw new Error("Please fill in course title and subject.");
      }

      // Insert class row
      const { data, error } = await supabase
        .from("classes")
        .insert({
          title,
          subject,
          description,
          teacher_id: teacherId,
        })
        .select()
        .single();

      if (error) throw error;

      // Append new class to state
      setClasses([{ ...data, isLive: false, sessionId: null }, ...classes]);
      setShowModal(false);
      setTitle("");
      setDescription("");
      setSubject("Math");
    } catch (err: unknown) {
      setModalError(getErrorMessage(err, "Failed to create class."));
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] flex flex-col font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .font-press-start { font-family: 'Press Start 2P', monospace; }
        .font-space-mono { font-family: 'Space Mono', monospace; }
        .btn-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; transition: transform 0.1s, box-shadow 0.1s; }
        .btn-retro:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0px 0px #1a1a1a; }
        .text-label-caps { font-size: 10px; line-height: 1.2; letter-spacing: 0.1em; font-weight: 700; }
      `}</style>
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#f0ebe3] border-b-[1.5px] border-[#1a1a1a] px-6 py-3">
        <div className="flex justify-between items-center">
          <span className="font-press-start text-[14px]">CALM</span>
          <span className="font-space-mono text-[11px] opacity-60">👨‍🏫 TEACHING</span>
        </div>
      </div>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-24 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-4 border-b-[1.5px] border-[#1a1a1a]">
          <div>
            <h1 className="font-press-start text-[16px] uppercase">Teaching Rooms</h1>
            <p className="font-space-mono text-[10px] opacity-60 mt-2">Welcome, {teacherName}. Manage classes and go live.</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-retro border-[1.5px] border-[#1a1a1a] bg-[#4ab5a8] text-white px-4 py-2 font-space-mono text-[10px] font-bold uppercase self-start"
          >
            + New Class
          </button>
        </div>

        {classes.length === 0 ? (
          <div className="bg-white border-[1.5px] border-[#1a1a1a] p-8 text-center max-w-md mx-auto flex flex-col items-center">
            <div className="font-press-start text-[20px] mb-4 opacity-30">+</div>
            <h3 className="font-space-mono font-bold text-[11px] mb-2 uppercase">No Classes</h3>
            <p className="font-space-mono text-[10px] opacity-60 mb-4">Create your first class to begin teaching.</p>
            <button
              onClick={() => setShowModal(true)}
              className="btn-retro border-[1.5px] border-[#1a1a1a] bg-[#4ab5a8] text-white px-4 py-2 font-space-mono text-[10px] font-bold uppercase"
            >
              Create Class
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {classes.map((c) => (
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
                </div>

                <div className="flex flex-col gap-3 mt-4 pt-3 border-t-[1.5px] border-[#1a1a1a]">
                  <Link href={`/class/${c.id}/study-room`} className="btn-retro border-[1.5px] border-[#1a1a1a] bg-white px-3 py-2 font-space-mono text-[10px] font-bold uppercase text-center">
                    Resources
                  </Link>
                  <Link href={`/class/${c.id}/live`} className="btn-retro border-[1.5px] border-[#1a1a1a] bg-[#d4614a] text-white px-3 py-2 font-space-mono text-[10px] font-bold uppercase text-center">
                    Go Live
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* CREATE CLASS MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1a1a1a]/60">
          <div className="w-full max-w-md bg-white border-[1.5px] border-[#1a1a1a] p-6 relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 font-space-mono text-[14px]">
              ✕
            </button>

            <h3 className="font-press-start text-[14px] uppercase mb-2">New Class</h3>
            <p className="font-space-mono text-[10px] opacity-60 mb-4">Create a distraction-free learning space.</p>

            {modalError && (
              <div className="bg-white border-[1.5px] border-[#d4614a] text-[#d4614a] text-[10px] px-3 py-2 mb-4 font-space-mono">
                ✗ {modalError}
              </div>
            )}

            <form onSubmit={handleCreateClass} className="space-y-3">
              <div>
                <label className="font-space-mono text-[10px] uppercase opacity-60 mb-1 block">Name</label>
                <input type="text" required placeholder="Class name" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border-[1.5px] border-[#1a1a1a] focus:outline-none bg-white font-space-mono text-[10px]" />
              </div>

              <div>
                <label className="font-space-mono text-[10px] uppercase opacity-60 mb-1 block">Subject</label>
                <select value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-2 border-[1.5px] border-[#1a1a1a] focus:outline-none bg-white font-space-mono text-[10px]">
                  <option value="Math">Math</option>
                  <option value="Science">Science</option>
                  <option value="English">English</option>
                  <option value="History">History</option>
                </select>
              </div>

              <div>
                <label className="font-space-mono text-[10px] uppercase opacity-60 mb-1 block">Description</label>
                <textarea placeholder="..." value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full px-3 py-2 border-[1.5px] border-[#1a1a1a] focus:outline-none bg-white font-space-mono text-[10px] resize-none" />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t-[1.5px] border-[#1a1a1a]">
                <button type="button" onClick={() => setShowModal(false)} className="btn-retro border-[1.5px] border-[#1a1a1a] bg-white px-3 py-1 font-space-mono text-[10px] font-bold uppercase">
                  Cancel
                </button>
                <button type="submit" disabled={modalLoading} className="btn-retro border-[1.5px] border-[#1a1a1a] bg-[#4ab5a8] text-white px-3 py-1 font-space-mono text-[10px] font-bold uppercase">
                  {modalLoading ? "..." : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
