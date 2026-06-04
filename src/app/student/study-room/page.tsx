"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Loader2, Plus } from "lucide-react";

interface Profile {
  full_name: string;
  role: "student" | "teacher";
}

interface Note {
  id: string;
  title: string;
  content: string;
  updated_at: string;
}

export default function MyStudyRoom() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [activeTab, setActiveTab] = useState<"notes" | "analysis" | "resources">("notes");

  // Notes Management
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [showNewNote, setShowNewNote] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Saving...");
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  // AI Analysis
  const [analysisText, setAnalysisText] = useState("");
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState("");

  const getErrorMessage = (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback;

  // Load saved notes
  const loadNotes = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("notes")
        .select("id, title, content, updated_at")
        .eq("student_id", userId)
        .is("class_id", null)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      console.error("Load notes error:", error);
    }
  };

  // Initialize
  useEffect(() => {
    async function init() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push("/auth/login");
          return;
        }

        // Fetch user profile
        const { data: userProfile } = await supabase
          .from("profiles")
          .select("full_name, role")
          .eq("id", user.id)
          .single();

        if (!userProfile) {
          router.push("/auth/login");
          return;
        }

        setProfile(userProfile as Profile);
        await loadNotes(user.id);
        setLoading(false);
      } catch (error) {
        console.error("Init error:", error);
        setLoading(false);
      }
    }

    init();
  }, [supabase, router]);

  // Handle new note
  const handleNewNote = () => {
    setNoteTitle("");
    setNoteContent("");
    setSelectedNote(null);
    setShowNewNote(true);
  };

  // Save note
  const handleSaveNote = async () => {
    if (!profile || !noteContent.trim()) {
      setSaveStatus("Note content cannot be empty");
      return;
    }

    setSaveStatus("Saving...");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setSaveStatus("Error: Not authenticated");
        return;
      }

      // Personal notes have class_id = NULL
      const { error } = await supabase
        .from("notes")
        .insert({
          title: noteTitle || "Untitled Note",
          content: noteContent,
          student_id: user.id,
          class_id: null, // Personal note - no class
        });

      if (error) throw error;
      setSaveStatus("✓ Note saved!");

      setShowNewNote(false);
      setNoteTitle("");
      setNoteContent("");
      await loadNotes(user.id); // Reload notes list
      setTimeout(() => setSaveStatus("All changes saved"), 2000);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to save");
      setSaveStatus(`Error: ${message}`);
      console.error("Save note error:", error);
    }
  };

  // AI Analysis handler
  const handleAnalyze = async () => {
    if (!analysisText.trim()) {
      setAnalysisResult("Please enter some text to analyze.");
      return;
    }

    setAnalysisLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Please analyze this text and provide insights:\n\n${analysisText}`,
        }),
      });

      const data = await response.json();
      setAnalysisResult(data.response || "Analysis complete.");
    } catch (error) {
      setAnalysisResult(`Error: ${getErrorMessage(error, "Analysis failed")}`);
    } finally {
      setAnalysisLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] flex flex-col font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .font-press-start { font-family: 'Press Start 2P', monospace; }
        .font-space-mono { font-family: 'Space Mono', monospace; }
        .btn-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; transition: transform 0.1s, box-shadow 0.1s; }
        .btn-retro:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0px 0px #1a1a1a; }
        .tab-active { background-color: #d4614a; color: white; }
        .tab-inactive { background-color: #e8dcc8; color: #1a1a1a; }
      `}</style>

      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#f0ebe3] border-b-[1.5px] border-[#1a1a1a] px-6 py-3">
        <div className="flex justify-between items-center">
          <span className="font-press-start text-[14px]">CALM</span>
          <span className="font-space-mono text-[11px] opacity-60">📖 MY STUDY ROOM</span>
          <button
            onClick={() => router.push("/student")}
            className="font-space-mono text-[10px] opacity-60 hover:opacity-100"
          >
            ← DASHBOARD
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-24 pb-6">
        {/* Header */}
        <div className="mb-8 border-b-[1.5px] border-[#1a1a1a] pb-4">
          <h1 className="font-press-start text-[16px] uppercase mb-2">My Study Room</h1>
          <p className="font-space-mono text-[11px] opacity-60">
            Welcome, {profile?.full_name}. Study, take notes, and analyze content anytime.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-3 mb-8 border-b-[1.5px] border-[#1a1a1a] pb-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab("notes")}
            className={`btn-retro px-4 py-2 font-space-mono text-[10px] font-bold uppercase whitespace-nowrap ${
              activeTab === "notes" ? "tab-active" : "tab-inactive"
            }`}
          >
            📝 Notes
          </button>
          <button
            onClick={() => setActiveTab("analysis")}
            className={`btn-retro px-4 py-2 font-space-mono text-[10px] font-bold uppercase whitespace-nowrap ${
              activeTab === "analysis" ? "tab-active" : "tab-inactive"
            }`}
          >
            🤖 AI Analysis
          </button>
          <button
            onClick={() => setActiveTab("resources")}
            className={`btn-retro px-4 py-2 font-space-mono text-[10px] font-bold uppercase whitespace-nowrap ${
              activeTab === "resources" ? "tab-active" : "tab-inactive"
            }`}
          >
            📚 Resources
          </button>
        </div>

        {/* NOTES TAB */}
        {activeTab === "notes" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Note Editor */}
            <div className="lg:col-span-2">
              <div className="bg-white border-[1.5px] border-[#1a1a1a] p-6">
                {showNewNote ? (
                  <>
                    <div className="mb-4">
                      <label className="font-space-mono text-[10px] font-bold uppercase block mb-2">
                        Note Title
                      </label>
                      <input
                        type="text"
                        value={noteTitle}
                        onChange={(e) => setNoteTitle(e.target.value)}
                        placeholder="Enter note title"
                        className="w-full border-[1.5px] border-[#1a1a1a] p-3 font-space-mono text-[11px]"
                      />
                    </div>
                    <div className="mb-4">
                      <label className="font-space-mono text-[10px] font-bold uppercase block mb-2">
                        Content
                      </label>
                      <textarea
                        value={noteContent}
                        onChange={(e) => setNoteContent(e.target.value)}
                        placeholder="Write your notes here..."
                        className="w-full border-[1.5px] border-[#1a1a1a] p-3 font-space-mono text-[11px] h-64 resize-none"
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={handleSaveNote}
                        className="btn-retro bg-[#d4614a] text-white px-4 py-2 font-space-mono text-[10px] font-bold uppercase"
                      >
                        SAVE NOTE
                      </button>
                      <button
                        onClick={() => {
                          setShowNewNote(false);
                          setNoteTitle("");
                          setNoteContent("");
                        }}
                        className="btn-retro bg-white border-[#1a1a1a] px-4 py-2 font-space-mono text-[10px] font-bold uppercase"
                      >
                        CANCEL
                      </button>
                    </div>
                    <div className="mt-2 font-space-mono text-[9px] opacity-60">{saveStatus}</div>
                  </>
                ) : selectedNote ? (
                  <>
                    <div className="mb-4">
                      <h3 className="font-space-mono text-[11px] font-bold uppercase mb-2">{selectedNote.title}</h3>
                      <p className="font-space-mono text-[9px] opacity-60 mb-4">
                        Updated: {new Date(selectedNote.updated_at).toLocaleDateString()}
                      </p>
                      <div className="border-[1.5px] border-[#1a1a1a] p-4 bg-[#f9f7f3] whitespace-pre-wrap font-space-mono text-[11px] h-64 overflow-y-auto">
                        {selectedNote.content}
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={handleNewNote}
                        className="btn-retro bg-[#d4614a] text-white px-4 py-2 font-space-mono text-[10px] font-bold uppercase"
                      >
                        + NEW NOTE
                      </button>
                      <button
                        onClick={() => setSelectedNote(null)}
                        className="btn-retro bg-white border-[#1a1a1a] px-4 py-2 font-space-mono text-[10px] font-bold uppercase"
                      >
                        CLOSE
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <div className="font-press-start text-[24px] mb-4 opacity-30">📝</div>
                    <p className="font-space-mono text-[11px] opacity-60 mb-6">
                      Create and manage your personal study notes
                    </p>
                    <button
                      onClick={handleNewNote}
                      className="btn-retro bg-[#d4614a] text-white px-6 py-3 font-space-mono text-[11px] font-bold uppercase inline-flex items-center gap-2"
                    >
                      <Plus size={16} /> NEW NOTE
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Saved Notes Sidebar */}
            <div className="bg-white border-[1.5px] border-[#1a1a1a] p-4">
              <h3 className="font-space-mono text-[10px] font-bold uppercase mb-4">📚 Your Notes ({notes.length})</h3>
              {notes.length === 0 ? (
                <p className="font-space-mono text-[9px] opacity-60">No notes yet. Create one to get started!</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {notes.map((note) => (
                    <button
                      key={note.id}
                      onClick={() => setSelectedNote(note)}
                      className={`w-full text-left p-3 border-[1.5px] font-space-mono text-[9px] transition-all ${
                        selectedNote?.id === note.id
                          ? "bg-[#d4614a] text-white border-[#d4614a]"
                          : "border-[#e8dcc8] hover:bg-[#f0ebe3]"
                      }`}
                    >
                      <div className="font-bold truncate">{note.title}</div>
                      <div className="opacity-70 text-[8px] mt-1">
                        {new Date(note.updated_at).toLocaleDateString()}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* AI ANALYSIS TAB */}
        {activeTab === "analysis" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input */}
            <div className="bg-white border-[1.5px] border-[#1a1a1a] p-6">
              <h3 className="font-space-mono text-[10px] font-bold uppercase mb-4">📊 Analyze Text</h3>
              <textarea
                value={analysisText}
                onChange={(e) => setAnalysisText(e.target.value)}
                placeholder="Paste text here for AI analysis..."
                className="w-full border-[1.5px] border-[#1a1a1a] p-3 font-space-mono text-[11px] h-64 resize-none mb-4"
              />
              <button
                onClick={handleAnalyze}
                disabled={analysisLoading}
                className="btn-retro bg-[#d4614a] text-white px-4 py-2 font-space-mono text-[10px] font-bold uppercase w-full disabled:opacity-50"
              >
                {analysisLoading ? "⏳ ANALYZING..." : "🔍 ANALYZE"}
              </button>
            </div>

            {/* Output */}
            <div className="bg-white border-[1.5px] border-[#1a1a1a] p-6">
              <h3 className="font-space-mono text-[10px] font-bold uppercase mb-4">✨ Result</h3>
              <div className="border-[1.5px] border-[#1a1a1a] p-4 h-64 overflow-y-auto font-space-mono text-[11px] whitespace-pre-wrap bg-[#f9f7f3]">
                {analysisResult || "Analysis results will appear here..."}
              </div>
            </div>
          </div>
        )}

        {/* RESOURCES TAB */}
        {activeTab === "resources" && (
          <div className="bg-white border-[1.5px] border-[#1a1a1a] p-6 text-center">
            <div className="font-press-start text-[24px] mb-4 opacity-30">📚</div>
            <p className="font-space-mono text-[11px] opacity-60 mb-4">
              Join classes to access shared resources and collaborate with classmates
            </p>
            <button
              onClick={() => router.push("/student/classes")}
              className="btn-retro bg-[#d4614a] text-white px-6 py-3 font-space-mono text-[11px] font-bold uppercase"
            >
              BROWSE CLASSES
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
