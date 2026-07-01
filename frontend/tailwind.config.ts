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
        background: "#0e1117",
        surface: "#12181f",
        border: "#1e2530",
        muted: "#4a6a8a",
        accent: "#1a4a7a",
      }
    },
  },
  plugins: [],
};
export default config;