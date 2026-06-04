import React from "react";

interface RetroFeatureCardProps {
  number: string;
  title: string;
  icon: React.ReactNode;
  bgColor?: "white" | "red" | "blue" | "teal";
  height?: "full" | "110" | "95" | "105";
  stagger?: boolean;
}

const heightClasses = {
  full: "h-full",
  "110": "h-[110%]",
  "95": "h-[95%]",
  "105": "h-[105%]",
};

const bgClasses = {
  white: "bg-white text-black",
  red: "bg-nxt-red text-white",
  blue: "bg-nxt-blue text-white",
  teal: "bg-teal-accent text-white",
};

export const RetroFeatureCard: React.FC<RetroFeatureCardProps> = ({
  number,
  title,
  icon,
  bgColor = "white",
  height = "full",
  stagger = false,
}) => {
  return (
    <div
      className={`
        hero-card ${heightClasses[height]} ${bgClasses[bgColor]}
        border-[1.5px] border-black
        flex flex-col justify-between p-6
        -mr-[0.75px]
        ${stagger ? "z-10" : ""}
        transition-transform duration-300 ease-out
        hover:translate-y-[-4px]
      `}
      style={{
        animation: stagger ? "none" : "none",
      }}
    >
      {/* Header */}
      <div className="flex justify-between items-start w-full">
        <span className="font-space-mono text-label-caps text-[13px] uppercase opacity-60">
          {number} / {title}
        </span>
        <div className="text-[20px]">{icon}</div>
      </div>

      {/* Center Icon */}
      <div className="flex justify-center items-center py-4">
        <div className="text-[48px] opacity-30">{icon}</div>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center w-full font-space-mono text-[10px] uppercase">
        <span>■ CALM-24</span>
        <span>ED</span>
      </div>
    </div>
  );
};
