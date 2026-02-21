import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        earth: {
          50: "#faf8f2",
          100: "#f2ead9",
          200: "#e4d5b0",
          300: "#d0b87a",
          400: "#c09a52",
          500: "#a87d3a",
          600: "#8c6330",
          700: "#6f4d27",
          800: "#5a3e22",
          900: "#4a3320",
        },
        forest: {
          50: "#f0f9f0",
          100: "#dcf0db",
          200: "#bbe1ba",
          300: "#8dca8b",
          400: "#5aac58",
          500: "#3a9038",
          600: "#2b7229",
          700: "#245b23",
          800: "#1f491f",
          900: "#1a3c1a",
        },
        harvest: {
          50: "#fff8ed",
          100: "#feefd4",
          200: "#fcdda8",
          300: "#f9c571",
          400: "#f6a33a",
          500: "#f38713",
          600: "#e46d09",
          700: "#bd530a",
          800: "#963f10",
          900: "#793511",
        },
        sky: {
          light: "#e8f4f8",
          DEFAULT: "#4a9dc7",
          dark: "#2d6e8a",
        },
      },
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        body: ["'DM Sans'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
        devanagari: ["'Noto Sans Devanagari'", "sans-serif"],
        telugu: ["'Noto Sans Telugu'", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out forwards",
        "slide-up": "slideUp 0.5s ease-out forwards",
        "scale-in": "scaleIn 0.4s ease-out forwards",
        float: "float 3s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { transform: "translateY(20px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        scaleIn: {
          from: { transform: "scale(0.95)", opacity: "0" },
          to: { transform: "scale(1)", opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backgroundImage: {
        "grain-texture": "url('/textures/grain.png')",
        "hero-gradient":
          "radial-gradient(ellipse at top, #1f491f 0%, #0f2210 60%)",
      },
      boxShadow: {
        "earth-sm": "0 2px 8px rgba(90, 62, 34, 0.12)",
        "earth-md": "0 4px 20px rgba(90, 62, 34, 0.18)",
        "earth-lg": "0 8px 40px rgba(90, 62, 34, 0.22)",
        "harvest-glow": "0 0 30px rgba(246, 163, 58, 0.3)",
        "forest-glow": "0 0 30px rgba(58, 144, 56, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
