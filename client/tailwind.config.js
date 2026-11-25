/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        canvas: "#0b1326",
        surface: {
          lowest: "#060e20",
          low: "#131b2e",
          DEFAULT: "#171f33",
          high: "#222a3d",
          highest: "#2d3449",
          card: "#1e293b",
          hover: "#253147",
        },
        primary: {
          DEFAULT: "#6366f1",
          light: "#c0c1ff",
          dark: "#494bd6",
          container: "#8083ff",
        },
        secondary: {
          DEFAULT: "#10b981",
          light: "#4edea3",
          dark: "#00a572",
        },
        tertiary: {
          DEFAULT: "#8b5cf6",
          light: "#d0bcff",
        },
        warning: {
          DEFAULT: "#f59e0b",
          light: "#fcd34d",
        },
        danger: {
          DEFAULT: "#f43f5e",
          light: "#ffb4ab",
          dark: "#93000a",
        },
        info: {
          DEFAULT: "#0ea5e9",
          light: "#7dd3fc",
        },
        border: {
          subtle: "#2d3449",
          DEFAULT: "#334155",
          highlight: "rgba(99, 102, 241, 0.4)",
        },
        text: {
          primary: "#dae2fd",
          muted: "#908fa0",
          dim: "#6b7280",
          highlight: "#ffffff",
        }
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0, 0, 0, 0.35), 0 1px 2px rgba(0, 0, 0, 0.2)',
        'card-hover': '0 10px 20px -5px rgba(0, 0, 0, 0.5), 0 4px 6px -2px rgba(0, 0, 0, 0.3)',
        'modal': '0 20px 25px -5px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(99, 102, 241, 0.3)',
      }
    },
  },
  plugins: [],
};