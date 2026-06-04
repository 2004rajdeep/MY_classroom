// Retro 8-bit Neo-Brutalist Theme Configuration
// Do not modify - this is the design system foundation

export const RETRO_COLORS = {
  cream: "#f0ebe3",
  white: "#ffffff",
  black: "#1a1a1a",
  red: "#d4614a",      // Muted tomato/brick red
  blue: "#7ba3c4",     // Dusty blue
  teal: "#4ab5a8",     // Teal accent
  darkGray: "#444748",
  lightGray: "#c4c7c7",
} as const;

export const RETRO_FONTS = {
  pressStart: "'Press Start 2P', monospace",
  spaceMono: "'Space Mono', monospace",
} as const;

// Tailwind custom config that should be in tailwind.config.ts
export const TAILWIND_EXTEND = {
  colors: {
    "surface-cream": RETRO_COLORS.cream,
    "border-black": RETRO_COLORS.black,
    "nxt-red": RETRO_COLORS.red,
    "nxt-blue": RETRO_COLORS.blue,
    "teal-accent": RETRO_COLORS.teal,
  },
  borderRadius: {
    DEFAULT: "0px",
    lg: "0px",
    xl: "0px",
  },
  fontFamily: {
    "press-start": RETRO_FONTS.pressStart,
    "space-mono": RETRO_FONTS.spaceMono,
  },
  spacing: {
    "margin-mobile": "16px",
    "margin-desktop": "48px",
  },
};
