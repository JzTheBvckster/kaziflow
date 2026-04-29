"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type ThemeMode = "light" | "dark";
export type ThemePalette = "invincible" | "omniman" | "viltrumite" | "oliver";

export type ThemePaletteOption = {
  id: ThemePalette;
  label: string;
  description: string;
  swatches: string[];
};

type ThemeContextValue = {
  theme: ThemeMode;
  isDark: boolean;
  palette: ThemePalette;
  palettes: ThemePaletteOption[];
  setTheme: (theme: ThemeMode) => void;
  setPalette: (palette: ThemePalette) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const paletteOptions: ThemePaletteOption[] = [
  {
    id: "invincible",
    label: "Sea Salt",
    description: "Hero gold, cobalt, and crimson energy.",
    swatches: ["#ffd54b", "#2f55ff", "#ff3b30"],
  },
  {
    id: "omniman",
    label: "Think!!",
    description: "Imperial red with crisp black and white contrast.",
    swatches: ["#e53935", "#111111", "#f5f5f5"],
  },
  {
    id: "viltrumite",
    label: "Worm!",
    description: "Boring minimalism.",
    swatches: ["#8f8f8f", "#d4d4d4", "#444444"],
  },
  {
    id: "oliver",
    label: "Bruh bruh",
    description: "Emerald grit with cosmic violet accents.",
    swatches: ["#2aa05a", "#124d3a", "#7d47b5"],
  },
];

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [palette, setPalette] = useState<ThemePalette>("invincible");

  useEffect(() => {
    const savedTheme = localStorage.getItem("kaziflow-theme");
    const savedPalette = localStorage.getItem("kaziflow-palette");

    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    } else {
      setTheme(
        window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light",
      );
    }

    if (
      savedPalette === "invincible" ||
      savedPalette === "omniman" ||
      savedPalette === "viltrumite" ||
      savedPalette === "oliver"
    ) {
      setPalette(savedPalette);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.palette = palette;
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("kaziflow-theme", theme);
    localStorage.setItem("kaziflow-palette", palette);
  }, [palette, theme]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === "dark",
      palette,
      palettes: paletteOptions,
      setTheme,
      setPalette,
      toggleTheme: () =>
        setTheme((current) => (current === "dark" ? "light" : "dark")),
    }),
    [palette, theme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
