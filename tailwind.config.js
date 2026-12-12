/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
  "./src/components/**/*.{js,jsx,ts,tsx}",
  "./src/features/**/*.{js,jsx,ts,tsx}",
  "./src/hooks/**/*.{js,jsx,ts,tsx}",
  "./src/utils/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // MoodMate Monochrome Glassmorphism palette
        primary: "#FFFFFF",
        "primary-pressed": "#E5E5E5",
        "primary-soft": "rgba(255,255,255,0.08)",
        accent: "#FFFFFF",
        "accent-soft": "rgba(255,255,255,0.10)",
        background: "#050505",
        surface: "#101010",
        "surface-muted": "#181818",
        border: "rgba(255,255,255,0.15)",
        "text-main": "#FFFFFF",
        "text-muted": "#A3A3A3",
        "text-subtle": "#666666",
        "text-inverse": "#050505",
        success: "#FFFFFF",
        warning: "#D4D4D8",
        danger: "#E4E4E7",
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "24px",
      },
    },
  },
  plugins: [],
}
