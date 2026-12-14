/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        plum: { DEFAULT: "#5B1A4A", dark: "#43123A", light: "#7A2864" },
        coral: { DEFAULT: "#F26B5B", hover: "#E0554A" },
        blush: "#FCEDEA",
        offwhite: "#FFFBF8",
        charcoal: "#2B2B2B",
      },
      fontFamily: {
        serif: ["Fraunces", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
