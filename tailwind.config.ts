import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1E2528",
        moss: "#7F957A",
        clay: "#C58D73",
        fog: "#F1F0EB",
        cream: "#FBF7F2",
        citron: "#E7DFA4",
        blush: "#E9BBB7",
        rose: "#F7E7E4",
        sage: "#DCE8D3",
        latte: "#E7D3BE",
        paper: "#FFFDF9",
        cocoa: "#8C624E"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(30, 37, 40, 0.10)",
        note: "0 24px 70px rgba(140, 98, 78, 0.14)"
      }
    }
  },
  plugins: []
};

export default config;
