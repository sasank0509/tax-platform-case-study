import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ledger: {
          paper: "#F7F5EF",
          paperDim: "#EFEBE1",
          line: "#DCD5C4",
          ink: "#1F2A24",
          inkSoft: "#4A5850",
          navy: "#1B2A3D",
        },
        stamp: {
          DEFAULT: "#B5432B", // auditor's ink-stamp red, used ONLY for trace lines/flags
          soft: "#E7CFC6",
        },
        verified: {
          DEFAULT: "#2F6A4F",
          soft: "#D9E8DE",
        },
        pending: {
          DEFAULT: "#9A7B24",
          soft: "#EFE3C3",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      backgroundImage: {
        "ledger-rule":
          "repeating-linear-gradient(transparent, transparent 27px, #DCD5C4 28px)",
      },
    },
  },
  plugins: [],
};
export default config;
