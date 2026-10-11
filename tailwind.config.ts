import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Couleurs échantillonnées sur les maquettes validées (oct. 2026)
        primary: { DEFAULT: "#6236E8", hover: "#5128D6", soft: "#7A52EF", muted: "#EFE9FD", deep: "#4C2FAF", tile: "#F5F1FF" },
        background: "#FFFFFF",
        surface: { DEFAULT: "#F7F4FD", 2: "#FAF8FE" },
        lavender: { 50: "#FBF8FF", 100: "#F3ECFD", 200: "#E0D0FD", 300: "#C9B2FA", 400: "#A98AF5" },
        ink: { DEFAULT: "#0F1238", body: "#35374A", secondary: "#6B6F80" },
        line: "#ECE8F6",
        success: { DEFAULT: "#22B04B", text: "#18A944", bg: "#EAFBEB" },
        warning: { DEFAULT: "#F5821F", text: "#F07206", bg: "#FEF1E2" },
        danger: "#DC2626",
        dark: "#14133D",
        track: "#EEF0F1",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        serif: ["var(--font-instrument)", "Georgia", "serif"],
        mono: ["var(--font-plex-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: { "4xl": "2rem" },
      boxShadow: {
        soft: "0 1px 2px rgba(15,18,56,0.04), 0 6px 20px -8px rgba(98,54,232,0.10)",
        glow: "0 10px 28px -10px rgba(98,54,232,0.55)",
        card: "0 2px 4px rgba(15,18,56,0.03), 0 20px 50px -18px rgba(98,54,232,0.28)",
      },
    },
  },
  plugins: [],
};
export default config;
