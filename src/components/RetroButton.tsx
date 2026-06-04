import React from "react";

interface RetroButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  children: React.ReactNode;
}

export const RetroButton = React.forwardRef<
  HTMLButtonElement,
  RetroButtonProps
>(({ variant = "primary", className = "", ...props }, ref) => {
  const baseClasses = `
    font-space-mono text-nav-link uppercase tracking-wider
    border-[1.5px] border-black
    px-6 py-3
    transition-all duration-100
    active:translate-x-[2px] active:translate-y-[2px]
    active:shadow-[2px_2px_0px_0px_#1a1a1a]
    hover:shadow-[4px_4px_0px_0px_#1a1a1a]
    shadow-[4px_4px_0px_0px_#1a1a1a]
    cursor-pointer
  `;

  const variantClasses = {
    primary: "bg-nxt-red text-white",
    secondary: "bg-white text-black",
    danger: "bg-nxt-blue text-white",
  };

  return (
    <button
      ref={ref}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...props}
    />
  );
});

RetroButton.displayName = "RetroButton";
