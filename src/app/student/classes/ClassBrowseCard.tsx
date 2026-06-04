"use client";

import { useState } from "react";

interface TeacherProfile {
  full_name: string | null;
}

interface AvailableClass {
  id: string;
  title: string;
  subject: string;
  description: string | null;
  teacher_id: string;
  profiles: TeacherProfile[] | null;
}

export function ClassBrowseCard({ 
  classData, 
  studentId 
}: { 
  classData: AvailableClass; 
  studentId: string;
}) {
  const [isJoining, setIsJoining] = useState(false);
  const [joined, setJoined] = useState(false);

  const handleJoin = async () => {
    setIsJoining(true);
    try {
      const response = await fetch("/api/enrollments/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId: classData.id,
          studentId: studentId,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setJoined(true);
        // Refresh page after 1 second to show the class in enrolled section
        setTimeout(() => window.location.reload(), 1000);
      } else {
        alert(`Failed to join: ${data.error}`);
      }
    } catch (error) {
      alert("Error joining class");
      console.error(error);
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="bg-[#f9f7f3] border-[1.5px] border-[#1a1a1a] p-4 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3 pb-2 border-b-[1.5px] border-[#1a1a1a]">
          <span className="font-space-mono text-[10px] uppercase opacity-60">{classData.subject}</span>
          <span className="font-space-mono text-[8px] bg-[#d4614a] text-white px-2 py-1 uppercase">Available</span>
        </div>
        <h3 className="font-space-mono font-bold text-[12px] mb-2 uppercase">{classData.title}</h3>
        <p className="font-space-mono text-[10px] opacity-60 mb-3 line-clamp-2">{classData.description || "—"}</p>
        <div className="font-space-mono text-[9px] opacity-50">👨‍🏫 {classData.profiles?.[0]?.full_name || "Teacher"}</div>
      </div>

      <button
        onClick={handleJoin}
        disabled={isJoining || joined}
        className={`btn-retro border-[1.5px] border-[#1a1a1a] px-3 py-2 font-space-mono text-[10px] font-bold uppercase text-center mt-4 pt-3 border-t-[1.5px] ${
          joined
            ? "bg-[#90ee90] text-[#1a1a1a]"
            : "bg-[#d4614a] text-white hover:opacity-80"
        } ${isJoining ? "opacity-50" : ""}`}
      >
        {isJoining ? "JOINING..." : joined ? "✓ JOINED" : "JOIN CLASS"}
      </button>
    </div>
  );
}
