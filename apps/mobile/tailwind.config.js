/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#0a0e1a",
        card: "#111827",
        border: "#1f2937",
        primary: "#3b82f6",
        "primary-foreground": "#fff",
        muted: "#374151",
        "muted-foreground": "#9ca3af",
        foreground: "#f9fafb",
        green: { 500: "#22c55e" },
        red: { 500: "#ef4444" },
      },
    },
  },
  plugins: [],
};
