import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          900: "#111827",
          800: "#1f2937",
          700: "#374151",
          600: "#4b5563",
        },
        text: {
          100: "#f3f4f6",
          70: "#9ca3af",
          50: "#6b7280",
        },
        accent: "#facf9e",
        border: "#ffffff15",
      },
      borderRadius: {
        card: "16px",
      },
      fontSize: {
        "heading-xl": ["40px", { lineHeight: "1.3" }],
        "heading-xl-pc": ["80px", { lineHeight: "1.3" }],
        "heading-lg": ["32px", { lineHeight: "1.3" }],
        "heading-lg-pc": ["48px", { lineHeight: "1.3" }],
        "heading-md": ["20px", { lineHeight: "1.3" }],
        "heading-md-pc": ["24px", { lineHeight: "1.3" }],
        "heading-sm": ["18px", { lineHeight: "1.3" }],
        "heading-sm-pc": ["20px", { lineHeight: "1.3" }],
        "heading-card": ["16px", { lineHeight: "1.3" }],
        "heading-card-pc": ["18px", { lineHeight: "1.3" }],
        body: ["16px", { lineHeight: "1.8" }],
        "body-sm": ["14px", { lineHeight: "1.6" }],
        caption: ["12px", { lineHeight: "1.4" }],
        label: ["10px", { lineHeight: "1.4" }],
      },
      keyframes: {
        ticker: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        ticker: "ticker 24s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
