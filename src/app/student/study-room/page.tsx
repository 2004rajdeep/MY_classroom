"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { 
  Loader2, Plus, FileText, PlaySquare, NotebookText, 
  MessageSquare, Send, X, UploadCloud, Save
} from "lucide-react";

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

interface ChatMessage {
  role: "user" | "ai";
  text: string;
}

const SUBJECTS = [
  { id: "mathematics", label: "Mathematics", icon: "➗" },
  { id: "science", label: "Science", icon: "🔬" },
  { id: "history", label: "History", icon: "🏛️" },
  { id: "english", label: "English", icon: "📚" },
  { id: "computer_science", label: "Computer Sci", icon: "💻" },
];

export default function MyStudyRoom() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  
  // State
  const [activeSubject, setActiveSubject] = useState<string | null>(null);
  const [activeResource, setActiveResource] = useState<"pdf" | "video" | "notes">("pdf");

  // Notes State
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [showNewNote, setShowNewNote] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  // PDF State (Persist per subject roughly via resetting)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  // Video State
  const [videoInput, setVideoInput] = useState("");
  const [youtubeVideoId, setYoutubeVideoId] = useState<string | null>(null);

  // AI Tutor State
  const [showAiTutor, setShowAiTutor] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: "ai", text: "Hi there! I'm your AI Tutor. How can I help you with your studies today?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fetch initial data
  useEffect(() => {
    async function init() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push("/auth/login");
          return;
        }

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
      } catch (error) {
        console.error("Init error:", error);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [supabase, router]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, showAiTutor]);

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

  const handleSubjectChange = (subjectId: string) => {
    setActiveSubject(subjectId);
    setActiveResource("pdf");
    // Clear sub-resource states so they don't leak between subjects
    setPdfUrl(null);
    setVideoInput("");
    setYoutubeVideoId(null);
    setShowNewNote(false);
    setSelectedNote(null);
    setSaveStatus("");
  };

  const handleNewNote = () => {
    setNoteTitle("");
    setNoteContent("");
    setSelectedNote(null);
    setShowNewNote(true);
    setSaveStatus("");
  };

  const handleSaveNote = async () => {
    if (!profile || !noteContent.trim() || !activeSubject) {
      setSaveStatus("Note content cannot be empty.");
      return;
    }

    setSaveStatus("Saving...");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Prepend subject tag to title
      const finalTitle = `[${activeSubject}] ${noteTitle || "Untitled Note"}`;

      const { error } = await supabase
        .from("notes")
        .insert({
          title: finalTitle,
          content: noteContent,
          student_id: user.id,
          class_id: null,
        });

      if (error) throw error;

      setSaveStatus("✓ Note saved!");
      setShowNewNote(false);
      setNoteTitle("");
      setNoteContent("");
      await loadNotes(user.id);
      
      setTimeout(() => setSaveStatus(""), 3000);
    } catch (error) {
      console.error("Save note error:", error);
      setSaveStatus("Error saving.");
    }
  };

  // Handle PDF Upload
  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === "application/pdf") {
      const url = URL.createObjectURL(file);
      setPdfUrl(url);
    } else {
      alert("Please upload a valid PDF file.");
    }
  };

  // Handle Video URL
  const handleAddVideo = () => {
    const match = videoInput.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&]{11})/);
    if (match && match[1]) {
      setYoutubeVideoId(match[1]);
    } else {
      alert("Invalid YouTube URL. Please enter a valid link.");
    }
  };

  // Handle Chat Submit
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg }),
      });
      
      const data = await response.json();
      setChatMessages(prev => [...prev, { role: "ai", text: data.response || "Sorry, I couldn't process that." }]);
    } catch (error) {
      console.error("Chat error:", error);
      setChatMessages(prev => [...prev, { role: "ai", text: "Oops, an error occurred. Please try again." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  // Filter notes by active subject
  const subjectNotes = notes.filter(n => n.title.startsWith(`[${activeSubject}]`));
  const activeSubjectLabel = SUBJECTS.find(s => s.id === activeSubject)?.label || "Subject";

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] flex flex-col font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .font-press-start { font-family: 'Press Start 2P', monospace; }
        .font-space-mono { font-family: 'Space Mono', monospace; }
        .btn-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; transition: transform 0.1s, box-shadow 0.1s; }
        .btn-retro:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0px 0px #1a1a1a; }
        .card-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; }
        .tab-active { background-color: #d4614a; color: white; }
        .tab-inactive { background-color: #e8dcc8; color: #1a1a1a; }
        .sub-tab-active { border-bottom: 3px solid #d4614a; color: #d4614a; }
        .sub-tab-inactive { border-bottom: 3px solid transparent; opacity: 0.6; }
      `}</style>

      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#f0ebe3] border-b-[1.5px] border-[#1a1a1a] px-6 py-3">
        <div className="flex justify-between items-center">
          <span className="font-press-start text-[14px]">CALM</span>
          <span className="font-space-mono text-[11px] opacity-60">MY STUDY ROOM</span>
          <div className="flex gap-4 items-center">
            <button 
              onClick={() => setShowAiTutor(!showAiTutor)}
              className="btn-retro bg-[#d4614a] text-white px-3 py-1 font-space-mono text-[10px] font-bold flex items-center gap-2"
            >
              <MessageSquare size={14} />
              {showAiTutor ? "CLOSE TUTOR" : "AI TUTOR"}
            </button>
            <button
              onClick={() => router.push("/student")}
              className="font-space-mono text-[10px] opacity-60 hover:opacity-100 uppercase"
            >
              ← Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="flex flex-1 mt-14 max-w-[1400px] w-full mx-auto p-6 gap-6 h-[calc(100vh-56px)]">
        
        {/* Sidebar - Subjects */}
        <div className="w-64 flex flex-col gap-3 h-full shrink-0">
          <div className="mb-4">
            <h1 className="font-press-start text-[12px] uppercase mb-2">Subjects</h1>
            <p className="font-space-mono text-[9px] opacity-60">
              Select a subject to open resources.
            </p>
          </div>

          {SUBJECTS.map((subject) => (
            <button
              key={subject.id}
              onClick={() => handleSubjectChange(subject.id)}
              className={`btn-retro px-4 py-3 font-space-mono text-[10px] font-bold uppercase flex items-center gap-3 text-left ${
                activeSubject === subject.id ? "tab-active" : "tab-inactive"
              }`}
            >
              <span className="text-[14px]">{subject.icon}</span> {subject.label}
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 card-retro bg-white flex flex-col overflow-hidden relative">
          
          {!activeSubject ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="font-press-start text-[32px] mb-4 opacity-30">🎒</div>
              <h2 className="font-press-start text-[16px] mb-4 uppercase">Welcome to your Study Room</h2>
              <p className="font-space-mono text-[11px] opacity-60 max-w-md">
                Please select a subject from the menu on the left to begin studying, taking notes, or viewing content.
              </p>
            </div>
          ) : (
            <>
              {/* Sub-Resource Tab Bar */}
              <div className="bg-[#f9f7f3] border-b-[1.5px] border-[#1a1a1a] flex px-4">
                <button
                  onClick={() => setActiveResource("pdf")}
                  className={`px-4 py-3 font-space-mono font-bold text-[10px] uppercase transition flex items-center gap-2 ${
                    activeResource === "pdf" ? "sub-tab-active" : "sub-tab-inactive hover:opacity-100"
                  }`}
                >
                  <FileText size={14} /> PDF Viewer
                </button>
                <button
                  onClick={() => setActiveResource("video")}
                  className={`px-4 py-3 font-space-mono font-bold text-[10px] uppercase transition flex items-center gap-2 ${
                    activeResource === "video" ? "sub-tab-active" : "sub-tab-inactive hover:opacity-100"
                  }`}
                >
                  <PlaySquare size={14} /> Video Player
                </button>
                <button
                  onClick={() => setActiveResource("notes")}
                  className={`px-4 py-3 font-space-mono font-bold text-[10px] uppercase transition flex items-center gap-2 ${
                    activeResource === "notes" ? "sub-tab-active" : "sub-tab-inactive hover:opacity-100"
                  }`}
                >
                  <NotebookText size={14} /> Study Notes
                </button>
              </div>

              {/* Sub-Resource Views */}
              <div className="flex-1 overflow-hidden flex flex-col">
                
                {/* PDF Viewer */}
                {activeResource === "pdf" && (
                  <div className="h-full flex flex-col relative bg-[#f9f7f3]">
                    <div className="p-4 border-b-[1.5px] border-[#1a1a1a] flex items-center justify-between bg-white">
                      <h2 className="font-space-mono font-bold text-[11px] uppercase flex items-center gap-2">
                        {activeSubjectLabel} PDF
                      </h2>
                      {!pdfUrl && (
                        <label className="btn-retro cursor-pointer bg-white px-4 py-2 font-space-mono text-[10px] font-bold flex items-center gap-2 uppercase">
                          <UploadCloud size={14} /> Upload PDF
                          <input type="file" accept="application/pdf" className="hidden" onChange={handlePdfUpload} />
                        </label>
                      )}
                      {pdfUrl && (
                        <button onClick={() => setPdfUrl(null)} className="btn-retro bg-white text-[#d4614a] px-3 py-1 font-space-mono text-[10px] font-bold uppercase">
                          Clear PDF
                        </button>
                      )}
                    </div>
                    <div className="flex-1 relative overflow-hidden">
                      {pdfUrl ? (
                        <embed src={pdfUrl} type="application/pdf" className="w-full h-full" />
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-40">
                          <FileText size={48} className="mb-4" />
                          <p className="font-space-mono text-[10px]">No PDF selected.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Video Player */}
                {activeResource === "video" && (
                  <div className="h-full flex flex-col p-6 bg-[#f9f7f3]">
                    <div className="bg-white border-[1.5px] border-[#1a1a1a] p-4 mb-6">
                      <h2 className="font-space-mono font-bold text-[11px] uppercase flex items-center gap-2 mb-4">
                        {activeSubjectLabel} Videos
                      </h2>
                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={videoInput}
                          onChange={(e) => setVideoInput(e.target.value)}
                          placeholder="Enter YouTube URL..."
                          className="flex-1 border-[1.5px] border-[#1a1a1a] px-3 py-2 font-space-mono text-[10px] outline-none"
                          onKeyDown={(e) => e.key === 'Enter' && handleAddVideo()}
                        />
                        <button 
                          onClick={handleAddVideo}
                          className="btn-retro bg-[#1a1a1a] text-white px-5 py-2 font-space-mono text-[10px] font-bold uppercase"
                        >
                          Load
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 bg-[#1a1a1a] border-[1.5px] border-[#1a1a1a] relative min-h-[300px]">
                      {youtubeVideoId ? (
                        <iframe
                          className="absolute inset-0 w-full h-full"
                          src={`https://www.youtube.com/embed/${youtubeVideoId}`}
                          title="YouTube video player"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        ></iframe>
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-[#f0ebe3] opacity-50">
                          <PlaySquare size={48} className="mb-4" />
                          <p className="font-space-mono text-[10px]">Enter a URL to watch</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Study Notes */}
                {activeResource === "notes" && (
                  <div className="h-full flex">
                    {/* Notes List Sidebar */}
                    <div className="w-1/3 border-r-[1.5px] border-[#1a1a1a] flex flex-col bg-[#f9f7f3]">
                      <div className="p-4 border-b-[1.5px] border-[#1a1a1a] flex justify-between items-center bg-white">
                        <h3 className="font-space-mono font-bold text-[11px] uppercase">{activeSubjectLabel} Notes</h3>
                        <button 
                          onClick={handleNewNote}
                          className="btn-retro bg-white p-1 text-[#1a1a1a]"
                          title="New Note"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <div className="flex-1 overflow-y-auto p-3 space-y-2">
                        {subjectNotes.length === 0 ? (
                          <div className="text-center p-4 font-space-mono text-[9px] opacity-50">
                            No notes found for this subject.
                          </div>
                        ) : (
                          subjectNotes.map((note) => {
                            // Strip the subject tag from the title display
                            const displayTitle = note.title.replace(`[${activeSubject}] `, "");
                            
                            return (
                              <button
                                key={note.id}
                                onClick={() => { setSelectedNote(note); setShowNewNote(false); setSaveStatus(""); }}
                                className={`w-full text-left p-3 border-[1.5px] transition-all font-space-mono text-[9px] ${
                                  selectedNote?.id === note.id && !showNewNote
                                    ? "bg-[#d4614a] text-white border-[#d4614a]"
                                    : "bg-white border-[#e8dcc8] hover:bg-[#f0ebe3] text-[#1a1a1a]"
                                }`}
                              >
                                <div className="font-bold truncate">{displayTitle || "Untitled"}</div>
                                <div className="opacity-70 text-[8px] mt-1">
                                  {new Date(note.updated_at).toLocaleDateString()}
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Note Editor */}
                    <div className="flex-1 bg-white flex flex-col">
                      {showNewNote ? (
                        <div className="flex flex-col h-full p-6">
                          <input
                            type="text"
                            value={noteTitle}
                            onChange={(e) => setNoteTitle(e.target.value)}
                            placeholder="NOTE TITLE"
                            className="font-space-mono font-bold text-[14px] uppercase border-b-[1.5px] border-[#1a1a1a] pb-2 mb-4 outline-none placeholder:opacity-30"
                          />
                          <textarea
                            value={noteContent}
                            onChange={(e) => setNoteContent(e.target.value)}
                            placeholder="Start typing..."
                            className="flex-1 w-full resize-none border-none outline-none font-space-mono text-[11px] leading-loose placeholder:opacity-30"
                          />
                          <div className="mt-4 pt-4 border-t-[1.5px] border-[#1a1a1a] flex items-center justify-between">
                            <span className="font-space-mono text-[9px] opacity-60 font-bold">{saveStatus}</span>
                            <div className="flex gap-3">
                              <button 
                                onClick={() => { setShowNewNote(false); setSaveStatus(""); }}
                                className="btn-retro bg-white px-4 py-2 font-space-mono text-[10px] font-bold uppercase"
                              >
                                Cancel
                              </button>
                              <button 
                                onClick={handleSaveNote}
                                className="btn-retro bg-[#d4614a] text-white px-4 py-2 font-space-mono text-[10px] font-bold uppercase flex items-center gap-2"
                              >
                                <Save size={14} /> Save
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : selectedNote ? (
                        <div className="flex flex-col h-full p-6 relative group">
                          <h2 className="font-space-mono font-bold text-[14px] uppercase mb-2 pr-12">
                            {selectedNote.title.replace(`[${activeSubject}] `, "")}
                          </h2>
                          <p className="font-space-mono text-[9px] opacity-40 mb-6 pb-4 border-b-[1.5px] border-[#1a1a1a]">
                            UPDATED: {new Date(selectedNote.updated_at).toLocaleDateString()}
                          </p>
                          <div className="flex-1 overflow-y-auto font-space-mono text-[11px] leading-loose whitespace-pre-wrap">
                            {selectedNote.content}
                          </div>
                          <button 
                            onClick={() => {
                              setNoteTitle(selectedNote.title.replace(`[${activeSubject}] `, ""));
                              setNoteContent(selectedNote.content);
                              setShowNewNote(true);
                            }}
                            className="btn-retro absolute top-6 right-6 p-2 bg-white opacity-0 group-hover:opacity-100"
                            title="Edit Copy"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center opacity-40 text-center p-8">
                          <NotebookText size={48} className="mb-4" />
                          <p className="font-space-mono text-[10px]">Select a note or create a new one.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
          
        </div>
      </div>

      {/* Floating AI Tutor Chatbot */}
      {showAiTutor && (
        <div className="card-retro fixed bottom-6 right-6 w-80 h-[450px] bg-white flex flex-col overflow-hidden z-[100]">
          {/* Chat Header */}
          <div className="bg-[#1a1a1a] text-white p-3 flex justify-between items-center border-b-[1.5px] border-[#1a1a1a]">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#d4614a] animate-pulse"></div>
              <h3 className="font-space-mono font-bold text-[10px] uppercase">AI Tutor</h3>
            </div>
            <button onClick={() => setShowAiTutor(false)} className="hover:text-[#d4614a] transition">
              <X size={16} />
            </button>
          </div>
          
          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto bg-[#f9f7f3] space-y-4">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] border-[1.5px] border-[#1a1a1a] px-3 py-2 font-space-mono text-[9px] leading-relaxed shadow-[2px_2px_0px_0px_#1a1a1a] ${
                  msg.role === "user" 
                    ? "bg-[#d4614a] text-white" 
                    : "bg-white text-[#1a1a1a]"
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isChatLoading && (
              <div className="flex justify-start">
                <div className="bg-white border-[1.5px] border-[#1a1a1a] px-3 py-2 shadow-[2px_2px_0px_0px_#1a1a1a] flex gap-1 items-center">
                  <div className="w-1.5 h-1.5 bg-[#1a1a1a] animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-[#1a1a1a] animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-1.5 h-1.5 bg-[#1a1a1a] animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <form onSubmit={handleChatSubmit} className="p-3 bg-white border-t-[1.5px] border-[#1a1a1a] flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 border-[1.5px] border-[#1a1a1a] px-3 py-2 font-space-mono text-[9px] outline-none"
            />
            <button 
              type="submit" 
              disabled={!chatInput.trim() || isChatLoading}
              className="btn-retro w-10 h-10 bg-[#1a1a1a] text-white flex items-center justify-center disabled:opacity-50"
            >
              <Send size={14} className="ml-1" />
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
