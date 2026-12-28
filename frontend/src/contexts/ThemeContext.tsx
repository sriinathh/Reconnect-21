import React, { createContext, useContext, useEffect, useState } from "react";
import type { ThemeId } from "../types/reunion";

interface ThemeOption {
  id: ThemeId;
  label: string;
  description: string;
  swatches: [string, string, string];
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "modern-blue",
    label: "Royal Blue",
    description: "Navy, indigo & cyan glass",
    swatches: ["#f5f8ff", "#2455d6", "#0ea5d8"]
  },
  {
    id: "light-nature",
    label: "Light Nature",
    description: "Warm white, emerald & gold",
    swatches: ["#fafcf8", "#087a45", "#d9b65d"]
  },
  {
    id: "dark-cinematic",
    label: "Dark Cinematic",
    description: "Navy night & violet glow",
    swatches: ["#070a14", "#8b5cf6", "#38bdf8"]
  },
  {
    id: "green-nature",
    label: "Green Nature",
    description: "Deep forest, lime & gold",
    swatches: ["#071912", "#22c55e", "#e6c66e"]
  },
  {
    id: "purple-glow",
    label: "Purple Glow",
    description: "Charcoal, violet & neon",
    swatches: ["#110b1f", "#a855f7", "#e879f9"]
  }
];

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "modern-blue",
  setTheme: () => {}
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    const saved = localStorage.getItem("reconnect21_theme_v2") as ThemeId | null;
    return THEME_OPTIONS.some((t) => t.id === saved) ? (saved as ThemeId) : "modern-blue";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("reconnect21_theme_v2", theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme: setThemeState }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
