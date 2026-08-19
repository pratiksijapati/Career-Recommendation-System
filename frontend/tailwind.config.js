/** @type {import('tailwindcss').Config} */
// tailwind.config.js
// Tells Tailwind which files to scan for class names
// content: all JS/JSX files in src/ folder
// darkMode: 'class' means dark mode is controlled by adding
//           'dark' class to the HTML element
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // Custom colors matching our dark theme
      colors: {
        primary:   "#6366f1",   // indigo
        secondary: "#8b5cf6",   // violet
        accent:    "#a78bfa",   // light violet
        dark: {
          900: "#0f172a",       // darkest background
          800: "#1e293b",       // card background
          700: "#334155",       // border color
          600: "#475569",       // muted elements
        },
        career: {
          software: "#6366f1",
          data:     "#8b5cf6",
          ux:       "#ec4899",
          business: "#f59e0b",
        }
      },
      // Custom fonts
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      // Custom animations
      animation: {
        "fade-in":    "fadeIn 0.5s ease-in-out",
        "slide-up":   "slideUp 0.4s ease-out",
        "pulse-slow": "pulse 3s infinite",
      },
      keyframes: {
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%":   { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)",    opacity: "1" },
        },
      },
    },
  },
  plugins: [],
}