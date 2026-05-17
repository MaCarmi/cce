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
        brand: {
          50: "#f0f9f4",
          100: "#dcf0e4",
          200: "#bbe1cc",
          300: "#8bcbaa",
          400: "#57b082",
          500: "#349565",
          600: "#25784f",
          700: "#1e6041",
          800: "#1b4d35",
          900: "#17402c",
          950: "#0c2419",
        },
      },
    },
  },
  plugins: [],
};

export default config;
