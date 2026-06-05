"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { 
  Loader2, 
  ArrowLeft, 
  Video, 
  FileText, 
  PenTool, 
  ClipboardList, 
  BookOpen, 
  MessageSquare, 
  Send, 
  X,
  CheckCircle2,
  Circle
} from "lucide-react";

interface Profile {
  full_name: string;
  role: "student" | "teacher";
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
  { id: "computer_science", label: "Computer Science", icon: "💻" },
];

const MOCK_DATA: Record<string, any> = {
  mathematics: {
    live: { ongoing: true, topic: "Advanced Algebra Concepts", teacher: "Mr. Smith" },
    pdfs: [
      { id: 1, title: "Algebra Formulas Cheat Sheet.pdf", date: "June 1, 2026" },
      { id: 2, title: "Geometry Theorem Proofs.pdf", date: "May 28, 2026" }
    ],
    classworks: [
      { id: 1, title: "Solve Equations 1-10 on Pg 42", status: "completed" },
      { id: 2, title: "Graphing Quadratic Functions", status: "pending" }
    ],
    assignments: [
      { id: 1, title: "Chapter 4 Homework Set", dueDate: "June 10, 2026", status: "pending" },
      { id: 2, title: "Mid-Term Project Submission", dueDate: "June 15, 2026", status: "pending" }
    ],
    syllabus: [
      "1. Introduction to Algebra",
      "2. Linear Equations & Inequalities",
      "3. Graphing Functions",
      "4. Geometry Basics",
      "5. Trigonometric Ratios"
    ]
  },
  science: {
    live: { ongoing: false, topic: "Next Class: Cellular Respiration", teacher: "Ms. Curie" },
    pdfs: [
      { id: 1, title: "Periodic Table Highlights.pdf", date: "June 2, 2026" },
      { id: 2, title: "Physics Kinematics Lab.pdf", date: "May 30, 2026" }
    ],
    classworks: [
      { id: 1, title: "Balancing Chemical Equations", status: "pending" },
      { id: 2, title: "Velocity Time Graphs Analysis", status: "completed" }
    ],
    assignments: [
      { id: 1, title: "Lab Report: Plant Cell Osmosis", dueDate: "June 12, 2026", status: "pending" }
    ],
    syllabus: [
      "1. Scientific Method",
      "2. Cell Biology",
      "3. Chemical Reactions",
      "4. Forces and Motion",
      "5. Earth Systems"
    ]
  },
  history: {
    live: { ongoing: true, topic: "The Industrial Revolution", teacher: "Dr. Jones" },
    pdfs: [
      { id: 1, title: "Timeline of World War II.pdf", date: "June 3, 2026" }
    ],
    classworks: [
      { id: 1, title: "Map Quiz: 19th Century Europe", status: "completed" }
    ],
    assignments: [
      { id: 1, title: "Essay: Causes of the French Revolution", dueDate: "June 14, 2026", status: "pending" }
    ],
    syllabus: [
      "1. Ancient Civilizations",
      "2. The Middle Ages",
      "3. Age of Discovery",
      "4. Industrial Revolution",
      "5. Modern Global Conflicts"
    ]
  },
  english: {
    live: { ongoing: false, topic: "Next Class: Shakespearean Sonnets", teacher: "Mrs. Hughes" },
    pdfs: [
      { id: 1, title: "Literary Devices Guide.pdf", date: "May 25, 2026" }
    ],
    classworks: [
      { id: 1, title: "Poetry Analysis Group Work", status: "pending" }
    ],
    assignments: [
      { id: 1, title: "Read Chapter 4-6 of Gatsby", dueDate: "June 8, 2026", status: "pending" }
    ],
    syllabus: [
      "1. Grammar and Composition",
      "2. Elements of Literature",
      "3. American Literature",
      "4. British Literature",
      "5. Creative Writing"
    ]
  },
  computer_science: {
    live: { ongoing: true, topic: "Data Structures: Linked Lists", teacher: "Prof. Turing" },
    pdfs: [
      { id: 1, title: "JavaScript ES6 Features.pdf", date: "June 4, 2026" },
      { id: 2, title: "React Lifecycle Methods.pdf", date: "June 5, 2026" }
    ],
    classworks: [
      { id: 1, title: "Build a Simple ToDo App", status: "pending" },
      { id: 2, title: "Algorithm Whiteboarding", status: "completed" }
    ],
    assignments: [
      { id: 1, title: "Final Project Proposal", dueDate: "June 20, 2026", status: "pending" }
    ],
    syllabus: [
      "1. Introduction to Programming",
      "2. Variables & Control Flow",
      "3. Functions & Objects",
      "4. Data Structures",
      "5. Web Technologies (HTML/CSS/JS)"
    ]
  }
};

export default function StudentClassroom() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);

  const [activeSubject, setActiveSubject] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"live" | "pdfs" | "classworks" | "assignments" | "syllabus">("live");

  // AI Tutor State
  const [showAiTutor, setShowAiTutor] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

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
      } catch (error) {
        console.error("Init error:", error);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [supabase, router]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, showAiTutor]);

  const handleSubjectClick = (subjectId: string) => {
    setActiveSubject(subjectId);
    setActiveTab("live");
    // Reset chat for new subject
    setChatMessages([
      { role: "ai", text: `Hi there! I'm your AI Tutor for ${SUBJECTS.find(s => s.id === subjectId)?.label}. How can I assist you with this subject today?` }
    ]);
  };

  const handleBackToSubjects = () => {
    setActiveSubject(null);
    setShowAiTutor(false);
  };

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
        body: JSON.stringify({ 
          message: `[Context: I am asking a question about ${activeSubject}] ${userMsg}` 
        }),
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

  const subjectData = activeSubject ? MOCK_DATA[activeSubject] : null;
  const subjectLabel = activeSubject ? SUBJECTS.find(s => s.id === activeSubject)?.label : "";

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a] flex flex-col font-sans relative">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .font-press-start { font-family: 'Press Start 2P', monospace; }
        .font-space-mono { font-family: 'Space Mono', monospace; }
        .btn-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; transition: transform 0.1s, box-shadow 0.1s; cursor: pointer; }
        .btn-retro:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0px 0px #1a1a1a; }
        .btn-retro:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0px 0px #1a1a1a; }
        .card-retro { border: 1.5px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a; }
        .tab-active { background-color: #d4614a; color: white; border-bottom: 3px solid #1a1a1a; }
        .tab-inactive { background-color: #e8dcc8; color: #1a1a1a; border-bottom: 3px solid transparent; opacity: 0.7; }
        .tab-inactive:hover { opacity: 1; }
      `}</style>

      {/* Top Navigation */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#f0ebe3] border-b-[1.5px] border-[#1a1a1a] px-6 py-3">
        <div className="flex justify-between items-center">
          <span className="font-press-start text-[14px]">CALM</span>
          <span className="font-space-mono text-[11px] opacity-60">📚 MY CLASSROOM</span>
          <button
            onClick={() => router.push("/student")}
            className="font-space-mono text-[10px] opacity-60 hover:opacity-100 uppercase"
          >
            ← DASHBOARD
          </button>
        </div>
      </div>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-24 pb-12">
        {!activeSubject ? (
          <>
            <div className="mb-12 border-b-[1.5px] border-[#1a1a1a] pb-6">
              <h1 className="font-press-start text-[20px] uppercase mb-4">
                My Classroom
              </h1>
              <p className="font-space-mono text-[11px] opacity-60 leading-relaxed">
                Welcome, {profile?.full_name}. Select a subject below to view live classes, assignments, classwork, syllabus, and interact with the AI Tutor.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SUBJECTS.map((subject) => (
                <div
                  key={subject.id}
                  onClick={() => handleSubjectClick(subject.id)}
                  className="btn-retro bg-white p-8 flex flex-col items-center justify-center text-center gap-4"
                >
                  <span className="text-[48px]">{subject.icon}</span>
                  <span className="font-press-start text-[12px] uppercase mt-2 leading-loose">
                    {subject.label}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Subject Dashboard Header */}
            <div className="mb-8">
              <button 
                onClick={handleBackToSubjects}
                className="font-space-mono text-[10px] uppercase opacity-60 hover:opacity-100 mb-6 flex items-center gap-2"
              >
                <ArrowLeft size={14} /> Back to Subjects
              </button>
              
              <div className="flex justify-between items-end border-b-[1.5px] border-[#1a1a1a] pb-6">
                <div>
                  <h1 className="font-press-start text-[24px] uppercase mb-2">
                    {subjectLabel}
                  </h1>
                  <p className="font-space-mono text-[11px] opacity-60">
                    Your complete dashboard for {subjectLabel}.
                  </p>
                </div>
                
                <button 
                  onClick={() => setShowAiTutor(!showAiTutor)}
                  className="btn-retro bg-[#d4614a] text-white px-4 py-3 font-space-mono text-[10px] font-bold uppercase flex items-center gap-2"
                >
                  <MessageSquare size={16} />
                  {showAiTutor ? "Close AI Tutor" : `${subjectLabel} AI Tutor`}
                </button>
              </div>
            </div>

            {/* Subject Tabs */}
            <div className="flex flex-wrap gap-2 mb-8">
              <button 
                onClick={() => setActiveTab("live")}
                className={`px-4 py-3 font-space-mono font-bold text-[10px] uppercase flex items-center gap-2 transition ${activeTab === "live" ? "tab-active" : "tab-inactive"}`}
              >
                <Video size={14} /> Live Classes
              </button>
              <button 
                onClick={() => setActiveTab("pdfs")}
                className={`px-4 py-3 font-space-mono font-bold text-[10px] uppercase flex items-center gap-2 transition ${activeTab === "pdfs" ? "tab-active" : "tab-inactive"}`}
              >
                <FileText size={14} /> PDFs
              </button>
              <button 
                onClick={() => setActiveTab("classworks")}
                className={`px-4 py-3 font-space-mono font-bold text-[10px] uppercase flex items-center gap-2 transition ${activeTab === "classworks" ? "tab-active" : "tab-inactive"}`}
              >
                <PenTool size={14} /> Classworks
              </button>
              <button 
                onClick={() => setActiveTab("assignments")}
                className={`px-4 py-3 font-space-mono font-bold text-[10px] uppercase flex items-center gap-2 transition ${activeTab === "assignments" ? "tab-active" : "tab-inactive"}`}
              >
                <ClipboardList size={14} /> Assignments
              </button>
              <button 
                onClick={() => setActiveTab("syllabus")}
                className={`px-4 py-3 font-space-mono font-bold text-[10px] uppercase flex items-center gap-2 transition ${activeTab === "syllabus" ? "tab-active" : "tab-inactive"}`}
              >
                <BookOpen size={14} /> Syllabus
              </button>
            </div>

            {/* Tab Content Areas */}
            <div className="card-retro bg-white min-h-[400px] p-8">
              
              {/* LIVE CLASSES */}
              {activeTab === "live" && (
                <div>
                  <h2 className="font-press-start text-[14px] uppercase mb-6">Live Classes</h2>
                  {subjectData?.live.ongoing ? (
                    <div className="border-[1.5px] border-[#d4614a] bg-[#fff8f0] p-6 flex flex-col md:flex-row justify-between items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-2 h-2 rounded-full bg-[#d4614a] animate-pulse"></div>
                          <span className="font-space-mono text-[10px] text-[#d4614a] font-bold uppercase">Class is Ongoing</span>
                        </div>
                        <h3 className="font-space-mono font-bold text-[14px] uppercase mb-1">{subjectData.live.topic}</h3>
                        <p className="font-space-mono text-[10px] opacity-60">Teacher: {subjectData.live.teacher}</p>
                      </div>
                      <button className="btn-retro bg-[#d4614a] text-white px-6 py-3 font-space-mono text-[10px] font-bold uppercase whitespace-nowrap">
                        JOIN LIVE SESSION
                      </button>
                    </div>
                  ) : (
                    <div className="border-[1.5px] border-[#1a1a1a] p-6 text-center opacity-60">
                      <Video size={32} className="mx-auto mb-4" />
                      <h3 className="font-space-mono font-bold text-[12px] uppercase mb-2">No Ongoing Live Classes</h3>
                      <p className="font-space-mono text-[10px]">{subjectData?.live.topic}</p>
                    </div>
                  )}
                </div>
              )}

              {/* PDFS */}
              {activeTab === "pdfs" && (
                <div>
                  <h2 className="font-press-start text-[14px] uppercase mb-6">Uploaded PDFs</h2>
                  {subjectData?.pdfs.length > 0 ? (
                    <div className="grid gap-4">
                      {subjectData.pdfs.map((pdf: any) => (
                        <div key={pdf.id} className="border-[1.5px] border-[#1a1a1a] p-4 flex justify-between items-center hover:bg-[#f9f7f3] transition">
                          <div className="flex items-center gap-4">
                            <FileText size={20} className="text-[#d4614a]" />
                            <div>
                              <div className="font-space-mono font-bold text-[11px] mb-1">{pdf.title}</div>
                              <div className="font-space-mono text-[9px] opacity-50">Uploaded: {pdf.date}</div>
                            </div>
                          </div>
                          <button className="btn-retro bg-white px-4 py-2 font-space-mono text-[9px] font-bold uppercase">View PDF</button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="font-space-mono text-[10px] opacity-60">No PDFs uploaded for this subject yet.</p>
                  )}
                </div>
              )}

              {/* CLASSWORKS */}
              {activeTab === "classworks" && (
                <div>
                  <h2 className="font-press-start text-[14px] uppercase mb-6">Classworks</h2>
                  <div className="grid gap-4">
                    {subjectData?.classworks.map((cw: any) => (
                      <div key={cw.id} className="border-[1.5px] border-[#1a1a1a] p-4 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          {cw.status === "completed" ? (
                            <CheckCircle2 size={20} className="text-green-600" />
                          ) : (
                            <Circle size={20} className="text-[#d4614a]" />
                          )}
                          <div className="font-space-mono font-bold text-[11px]">{cw.title}</div>
                        </div>
                        <span className={`font-space-mono text-[9px] font-bold uppercase px-2 py-1 ${cw.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-[#d4614a]'}`}>
                          {cw.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ASSIGNMENTS */}
              {activeTab === "assignments" && (
                <div>
                  <h2 className="font-press-start text-[14px] uppercase mb-6">Assignments</h2>
                  <div className="grid gap-4">
                    {subjectData?.assignments.map((assignment: any) => (
                      <div key={assignment.id} className="border-[1.5px] border-[#1a1a1a] p-4">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="font-space-mono font-bold text-[12px] mb-1">{assignment.title}</div>
                            <div className="font-space-mono text-[9px] opacity-60 text-red-600 font-bold">Due: {assignment.dueDate}</div>
                          </div>
                          <span className="font-space-mono text-[9px] font-bold uppercase px-2 py-1 bg-orange-100 text-[#d4614a]">
                            {assignment.status}
                          </span>
                        </div>
                        <button className="btn-retro bg-[#1a1a1a] text-white px-4 py-2 font-space-mono text-[9px] font-bold uppercase">
                          Submit Assignment
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SYLLABUS */}
              {activeTab === "syllabus" && (
                <div>
                  <h2 className="font-press-start text-[14px] uppercase mb-6">Syllabus Overview</h2>
                  <div className="border-[1.5px] border-[#1a1a1a] p-6 bg-[#f9f7f3]">
                    <ul className="space-y-4">
                      {subjectData?.syllabus.map((item: string, idx: number) => (
                        <li key={idx} className="font-space-mono text-[11px] flex items-center gap-3">
                          <div className="w-1.5 h-1.5 bg-[#d4614a] rounded-full"></div>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Floating AI Tutor Chatbot */}
      {showAiTutor && activeSubject && (
        <div className="card-retro fixed bottom-6 right-6 w-80 h-[450px] bg-white flex flex-col overflow-hidden z-[100]">
          <div className="bg-[#1a1a1a] text-white p-3 flex justify-between items-center border-b-[1.5px] border-[#1a1a1a]">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#d4614a] animate-pulse"></div>
              <h3 className="font-space-mono font-bold text-[10px] uppercase">{subjectLabel} AI Tutor</h3>
            </div>
            <button onClick={() => setShowAiTutor(false)} className="hover:text-[#d4614a] transition">
              <X size={16} />
            </button>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto bg-[#f9f7f3] space-y-4">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] border-[1.5px] border-[#1a1a1a] px-3 py-2 font-space-mono text-[9px] leading-relaxed shadow-[2px_2px_0px_0px_#1a1a1a] ${
                  msg.role === "user" ? "bg-[#d4614a] text-white" : "bg-white text-[#1a1a1a]"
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

          <form onSubmit={handleChatSubmit} className="p-3 bg-white border-t-[1.5px] border-[#1a1a1a] flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask a question..."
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
