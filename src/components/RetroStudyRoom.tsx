"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RetroButton } from "./RetroButton";

interface RetroStudyRoomProps {
  classTitle: string;
  classSubject: string;
}

export const RetroStudyRoom: React.FC<RetroStudyRoomProps> = ({
  classTitle,
  classSubject,
}) => {
  const [notesExpanded, setNotesExpanded] = useState(false);

  return (
    <div className="min-h-screen bg-surface-cream text-black">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        
        .font-press-start {
          font-family: 'Press Start 2P', monospace;
        }

        .font-space-mono {
          font-family: 'Space Mono', monospace;
        }

        .text-headline-sm {
          font-size: 14px;
          line-height: 1.4;
        }

        .text-nav-link {
          font-size: 13px;
          line-height: 1;
        }

        .text-label-caps {
          font-size: 11px;
          line-height: 1.2;
          letter-spacing: 0.1em;
          font-weight: 700;
        }
      `}</style>

      {/* TOP SHELL BAR */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-surface-cream border-b-[1.5px] border-black">
        <div className="flex justify-between items-center px-[16px] md:px-[48px] py-3">
          {/* Left: Logo + Class Info */}
          <div className="flex items-center gap-6">
            <Link
              href="/student/classroom"
              className="font-press-start text-headline-sm text-[12px] hover:opacity-70 transition-opacity"
            >
              CALM<span className="text-nxt-red ml-1">■</span>
            </Link>
            <div className="hidden md:flex flex-col gap-0.5">
              <span className="font-space-mono text-label-caps text-[9px] opacity-40 uppercase">
                {classSubject}
              </span>
              <span className="font-space-mono text-nav-link text-[13px] font-bold">
                {classTitle}
              </span>
            </div>
          </div>

          {/* Right: Status + Lang */}
          <div className="flex items-center gap-4">
            <div className="font-space-mono text-label-caps text-[11px] opacity-60">
              <span className="text-nxt-red mr-1">●</span>
              LIVE
            </div>
            <div className="font-space-mono text-label-caps text-[11px]">
              <span className="opacity-40">EN</span> / <span className="opacity-40">HI</span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="pt-[60px] pb-[120px] px-[16px] md:px-[24px]">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-[2px] h-[calc(100vh-180px)]">
          {/* LEFT PANEL: Resources / Controls */}
          <div className="md:col-span-1 bg-white border-[1.5px] border-black flex flex-col overflow-hidden">
            <div className="border-b-[1.5px] border-black p-3 bg-white">
              <h3 className="font-space-mono text-label-caps text-[11px] uppercase">
                Resources
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="border-[1.5px] border-black p-3 bg-surface-cream hover:bg-white transition-colors cursor-pointer"
                >
                  <div className="font-space-mono text-[10px] font-bold truncate">
                    Ch{idx}_Study_Guide.pdf
                  </div>
                  <div className="font-space-mono text-[8px] opacity-40 mt-1">
                    {idx * 250}KB
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t-[1.5px] border-black p-3 space-y-2">
              <RetroButton
                variant="primary"
                className="w-full text-[10px] px-2 py-2"
              >
                Upload
              </RetroButton>
              <RetroButton
                variant="secondary"
                className="w-full text-[10px] px-2 py-2"
              >
                Download All
              </RetroButton>
            </div>
          </div>

          {/* CENTER PANEL: Main Content Viewer */}
          <div className="md:col-span-2 bg-white border-[1.5px] border-black flex flex-col overflow-hidden">
            <div className="border-b-[1.5px] border-black p-4 bg-surface-cream">
              <div className="font-space-mono text-label-caps text-[11px] uppercase opacity-60">
                📖 Content Viewer
              </div>
            </div>

            <div className="flex-1 bg-surface-cream flex items-center justify-center p-4">
              <div className="text-center">
                <div className="font-press-start text-[20px] mb-4 opacity-30">
                  [PDF VIEWER]
                </div>
                <div className="font-space-mono text-[12px] opacity-40">
                  Select a resource from the left panel to view here
                </div>
              </div>
            </div>

            {/* Video / Interactive Placeholder */}
            <div className="border-t-[1.5px] border-black p-3 bg-white space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <RetroButton
                  variant="secondary"
                  className="text-[10px] px-2 py-2"
                >
                  Play Video
                </RetroButton>
                <RetroButton
                  variant="secondary"
                  className="text-[10px] px-2 py-2"
                >
                  Visualize
                </RetroButton>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Notes + AI Tutor */}
          <div className="md:col-span-1 flex flex-col gap-[2px] overflow-hidden">
            {/* Notes Section */}
            <div className="flex-1 bg-white border-[1.5px] border-black flex flex-col overflow-hidden">
              <div
                className="border-b-[1.5px] border-black p-3 bg-surface-cream cursor-pointer hover:bg-white transition-colors"
                onClick={() => setNotesExpanded(!notesExpanded)}
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-space-mono text-label-caps text-[11px] uppercase">
                    📝 My Notes
                  </h3>
                  <span className="text-[12px]">{notesExpanded ? "−" : "+"}</span>
                </div>
              </div>

              <textarea
                placeholder="Type your study notes... Auto-saved"
                className="flex-1 p-3 bg-surface-cream border-none focus:outline-none font-space-mono text-[12px] resize-none"
              />

              <div className="border-t-[1.5px] border-black p-2 bg-white">
                <div className="font-space-mono text-[9px] opacity-40 text-right">
                  Saving...
                </div>
              </div>
            </div>

            {/* AI Tutor Placeholder */}
            <div className="flex-1 bg-nxt-blue text-white border-[1.5px] border-black flex flex-col p-4">
              <div className="font-press-start text-[12px] mb-3">AI</div>
              <div className="font-space-mono text-[11px] leading-relaxed flex-1">
                <p className="mb-3">Doubt Assistant</p>
                <p className="text-[10px] opacity-80">
                  Ask questions about the material. Phase-2: RAG-LLM powered.
                </p>
              </div>
              <RetroButton
                variant="secondary"
                className="w-full text-[10px] px-2 py-2 mt-3"
                disabled
              >
                Coming Soon
              </RetroButton>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM UTILITY STRIP */}
      <div className="fixed bottom-0 left-0 right-0 bg-surface-cream border-t-[1.5px] border-black">
        <div className="flex justify-between items-center px-[16px] md:px-[48px] py-3 gap-4">
          {/* Left Controls */}
          <div className="flex gap-2">
            <button className="border-[1.5px] border-black px-3 py-2 font-space-mono text-[10px] bg-white hover:bg-nxt-red hover:text-white transition-colors">
              ✓ Attendance
            </button>
            <button className="border-[1.5px] border-black px-3 py-2 font-space-mono text-[10px] bg-white hover:bg-nxt-red hover:text-white transition-colors">
              📂 Resources
            </button>
          </div>

          {/* Center: Session Status */}
          <div className="font-space-mono text-label-caps text-[11px] text-center opacity-60">
            Session • 45 min remaining
          </div>

          {/* Right Controls */}
          <div className="flex gap-2">
            <button className="border-[1.5px] border-black px-3 py-2 font-space-mono text-[10px] bg-white hover:bg-nxt-blue hover:text-white transition-colors">
              🤖 AI Help
            </button>
            <RetroButton
              variant="primary"
              className="text-[10px] px-3 py-2"
              onClick={() => {}}
            >
              Exit
            </RetroButton>
          </div>
        </div>
      </div>
    </div>
  );
};
