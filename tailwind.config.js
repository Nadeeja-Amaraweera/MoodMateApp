/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        mood: {
          bg: "#10111A",
          secondary: "#191B28",
          accent: "#A78BFA",
          "accent-pressed": "#9171F5",
          "accent-secondary": "#7C83FD",
          text: "#F5F3FA",
          muted: "#A5A5B5",
          input: "#1D1F2D",
          border: "#303244",
        },
      },
    },
  },
  plugins: [],
}
