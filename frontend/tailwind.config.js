/** Palette and type are named after the box office: ink, paper, stub. */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#1F1A4D", 700: "#2E2870", 500: "#4B4496", 300: "#8E89C4" },
        paper: { DEFAULT: "#F4F3FA", 200: "#E8E6F4" },
        stub: { DEFAULT: "#FFC233", 600: "#E9A800" },
        signal: { DEFAULT: "#D93B55", 100: "#FBE4E8" },
        mint: { DEFAULT: "#0F8A68", 100: "#DDF3EC" },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"DM Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: { ticket: "0 1px 0 rgba(31,26,77,.06), 0 12px 28px -14px rgba(31,26,77,.35)" },
    },
  },
  plugins: [],
};
