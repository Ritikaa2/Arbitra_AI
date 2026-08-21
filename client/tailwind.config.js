/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0B0E11",
        panel: "#12161C",
        panelAlt: "#161B22",
        borderDark: "#222A35",
        recovery: "#4FA8FF",
        advocate: "#E8944C",
        supervisor: "#9D72FF",
        danger: "#FF4D4D",
        success: "#2ECC71",
        warning: "#F39C12",
        muted: "#8B949E",
        textMain: "#E6EDF3",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
        heading: ["var(--font-space-grotesk)", "Space Grotesk", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "JetBrains Mono", "monospace"],
      },
      animation: {
        'fade-in': 'fadeIn 150ms ease-out forwards',
        'fill-bar': 'fillBar 150ms ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(2px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fillBar: {
          '0%': { width: '0%' },
          '100%': { width: 'var(--target-width)' },
        }
      }
    },
  },
  plugins: [],
};
