import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B2D57",
        panel: "#FFFFFF",
        line: "#D9E4EF",
        mist: "#64748B",
        bone: "#122033",
        signal: "#1458C8",
        amber: "#B7791F",
        danger: "#D92D20",
      },
      fontFamily: {
        display: ["Sora", "Inter", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      boxShadow: {
        glow: "0 18px 45px rgba(11, 45, 87, 0.10)",
      },
      borderRadius: {
        card: "8px",
      },
    },
  },
  plugins: [],
};

export default config;
