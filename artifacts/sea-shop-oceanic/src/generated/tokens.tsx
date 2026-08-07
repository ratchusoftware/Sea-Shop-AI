/* GENERATED FROM tokens.json -- DO NOT EDIT. Run scripts/build-tokens.mjs. */
// Portable design tokens (colors as hex). Web consumes the theme via
// src/index.css; mobile (Expo) and any other platform import this object so the
// whole product shares one source of truth.
export const tokens = {
  "color": {
    "light": {
      "primary": "#003f80",
      "secondary": "#d9e4ea",
      "accent": "#f2a80c",
      "background": "#f5f8fa",
      "foreground": "#1c2639",
      "card": "#ffffff",
      "cardForeground": "#1c2639",
      "popover": "#ffffff",
      "popoverForeground": "#1c2639",
      "primaryForeground": "#ffffff",
      "secondaryForeground": "#1c2639",
      "muted": "#e1eaee",
      "mutedForeground": "#637080",
      "accentForeground": "#003366",
      "destructive": "#d62626",
      "destructiveForeground": "#ffffff",
      "border": "#ccdae0",
      "input": "#ccdae0",
      "ring": "#003f80",
      "chart1": "#003f80",
      "chart2": "#f2a80c",
      "chart3": "#339999",
      "chart4": "#cc3370",
      "chart5": "#e67d33",
      "sidebar": "#ffffff",
      "sidebarForeground": "#1c2639",
      "sidebarBorder": "#ccdae0",
      "sidebarPrimary": "#003f80",
      "sidebarPrimaryForeground": "#ffffff",
      "sidebarAccent": "#e1eaee",
      "sidebarAccentForeground": "#1c2639",
      "sidebarRing": "#003f80"
    },
    "dark": {
      "primary": "#f2a80c",
      "secondary": "#26334c",
      "accent": "#f2a80c",
      "background": "#131a26",
      "foreground": "#f5f8fa",
      "card": "#192132",
      "cardForeground": "#f5f8fa",
      "popover": "#192132",
      "popoverForeground": "#f5f8fa",
      "primaryForeground": "#002649",
      "secondaryForeground": "#f5f8fa",
      "muted": "#26334c",
      "mutedForeground": "#8c9db4",
      "accentForeground": "#002649",
      "destructive": "#e04d4d",
      "destructiveForeground": "#ffffff",
      "border": "#26334c",
      "input": "#26334c",
      "ring": "#f2a80c",
      "chart1": "#f2a80c",
      "chart2": "#3385cc",
      "chart3": "#4cb3b3",
      "chart4": "#cc4d80",
      "chart5": "#ed9b5c",
      "sidebar": "#192132",
      "sidebarForeground": "#f5f8fa",
      "sidebarBorder": "#26334c",
      "sidebarPrimary": "#f2a80c",
      "sidebarPrimaryForeground": "#002649",
      "sidebarAccent": "#26334c",
      "sidebarAccentForeground": "#f5f8fa",
      "sidebarRing": "#f2a80c"
    }
  },
  "fontFamily": {
    "sans": [
      "Plus Jakarta Sans",
      "sans-serif"
    ],
    "serif": [
      "Playfair Display",
      "serif"
    ],
    "mono": [
      "Menlo",
      "monospace"
    ]
  },
  "radius": "0.5rem",
  "spacing": "0.25rem"
} as const;

export type Tokens = typeof tokens;
export default tokens;
