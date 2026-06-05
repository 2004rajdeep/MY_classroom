import React from "react";
import Link from "next/link";
import { RetroButton } from "./RetroButton";

interface RetroTopBarProps {
  logo?: string;
  showNav?: boolean;
  rightContent?: React.ReactNode;
}

export const RetroTopBar: React.FC<RetroTopBarProps> = ({
  logo = "CALM LEARNROOM",
  showNav = true,
  rightContent,
}) => {
  return (
    <nav className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-[16px] md:px-[48px] py-4 bg-surface-cream border-b-[1.5px] border-black">
      {/* Left: Logo */}
      <div className="flex items-center gap-8">
        <div className="font-press-start text-headline-sm tracking-tighter flex items-end">
          <span className="text-[14px]">{logo}</span>
          <span className="text-nxt-red mb-1 ml-1 text-[16px]">■</span>
        </div>

        {/* Center Nav Links */}
        {showNav && (
          <div className="hidden md:flex gap-6">
            <Link
              href="/student/classroom"
              className="font-space-mono text-nav-link text-[13px] uppercase tracking-widest hover:opacity-70 transition-opacity"
            >
              Study Rooms
            </Link>
            <Link
              href="/"
              className="font-space-mono text-nav-link text-[13px] uppercase tracking-widest hover:opacity-70 transition-opacity"
            >
              Dashboard
            </Link>
          </div>
        )}
      </div>

      {/* Right: CTA or Custom Content */}
      <div className="flex items-center gap-4 md:gap-8">
        {rightContent || (
          <Link href="/auth/login">
            <RetroButton variant="primary" className="text-[13px] px-4 py-2">
              Sign In
            </RetroButton>
          </Link>
        )}
      </div>
    </nav>
  );
};
