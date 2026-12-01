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
        // MoodMate warm, calm palette
        primary: "#E88A5C",
        "primary-pressed": "#D6794B",
        "primary-soft": "#FBE6D8",
        accent: "#7C6BD6",
        "accent-soft": "#EDE9FB",
        background: "#FFF9F4",
        surface: "#FFFFFF",
        "surface-muted": "#F6EFE8",
        border: "#EADFD3",
        "text-main": "#2B2320",
        "text-muted": "#6B5F58",
        "text-inverse": "#FFFFFF",
        success: "#4F9D69",
        warning: "#E0A63A",
        danger: "#C8553D",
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
