import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: "#050505",
          deep: "#020202",
          gray: "#0a0a0a",
          surface: "#09090b",
          "surface-alt": "#080808",
          slate: "#1a1a1a",
          "slate-medium": "#333333",
          "slate-light": "#888888",
          muted: "#71717a",
          accent: "#a1a1aa",
          subtle: "#8b8b98",
          neon: "#a78bfa",
          "neon-blue": "#8b5cf6",
          emerald: "#c084fc",
          ice: "#f8fafc",
          soft: "#e2e8f0",
          "soft-dim": "#e4e4e7",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
