"use client";

import React, { useState, useEffect } from "react";

interface RetroBottomBarProps {
  leftLabel?: string;
  location?: string;
  showClock?: boolean;
}

export const RetroBottomBar: React.FC<RetroBottomBarProps> = ({
  leftLabel = "SCROLL DOWN",
  location = "INDIA",
  showClock = true,
}) => {
  const [time, setTime] = useState<string>("00:00:00");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, "0");
      const m = String(now.getMinutes()).padStart(2, "0");
      const s = String(now.getSeconds()).padStart(2, "0");
      setTime(`${h}:${m}:${s}`);
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="fixed bottom-0 left-0 w-full z-50 flex justify-between items-center px-[16px] md:px-[48px] py-3 bg-surface-cream border-t-[1.5px] border-black">
      {/* Left: Scroll label */}
      <div className="flex items-center gap-2">
        <span className="text-[16px] animate-bounce">▼</span>
        <span className="font-space-mono text-label-caps text-[13px] uppercase opacity-40">
          {leftLabel}
        </span>
      </div>

      {/* Right: Location + Clock */}
      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 font-space-mono text-label-caps text-[13px]">
          <span className="opacity-40">LOC:</span>
          <span>{location}</span>
        </div>

        {showClock && (
          <div className="flex items-center gap-2 font-space-mono text-label-caps text-[13px]">
            <span className="opacity-40">TIME:</span>
            <span className="bg-black text-surface-cream px-2 py-1 font-bold tracking-wider">
              {time}
            </span>
          </div>
        )}
      </div>
    </footer>
  );
};
