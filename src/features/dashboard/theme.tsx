"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";

import { saveThemePreference } from "@/src/features/dashboard/actions";
import type { ThemeMode, ThemePalette } from "@/src/features/dashboard/types";

export type ThemePaletteOption = {
  id: ThemePalette;
  label: string;
  description: string;
  swatches: string[];
};

type ThemeContextValue = {
  theme: ThemeMode;
  effectiveTheme: Exclude<ThemeMode, "system">;
  isDark: boolean;
  palette: ThemePalette;
  palettes: ThemePaletteOption[];
  setTheme: (theme: ThemeMode) => void;
  setPalette: (palette: ThemePalette) => void;
  toggleTheme: () => void;
  isSaving: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const paletteOptions: ThemePaletteOption[] = [
  {
    id: "invincible",
    label: "Sea Salt!",
    description: "It's because he's [Title Card].",
    swatches: ["#ffd54b", "#2f55ff", "#ff3b30"],
  },
  {
    id: "omniman",
    label: "You dad!",
    description: "Sometimes you gotta think!!.",
    swatches: ["#e53935", "#111111", "#f5f5f5"],
  },
  {
    id: "viltrumite",
    label: "Stand Down Worm!!",
    description: "Too few yet still glorious.",
    swatches: ["#8f8f8f", "#d4d4d4", "#444444"],
  },
  {
    id: "oliver",
    label: "Bruh Bruh!",
    description: "Too eager, little skill.",
    swatches: ["#2aa05a", "#124d3a", "#7d47b5"],
  },
];

type ThemeProviderProps = {
  children: React.ReactNode;
  initialTheme?: ThemeMode;
  initialPalette?: ThemePalette;
  persistToDatabase?: boolean;
};

export function ThemeProvider({
  children,
  initialTheme = "system",
  initialPalette = "invincible",
  persistToDatabase = false,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeMode>(initialTheme);
  const [systemTheme, setSystemTheme] =
    useState<Exclude<ThemeMode, "system">>("light");
  const [palette, setPaletteState] = useState<ThemePalette>(initialPalette);
  const [isSaving, startSaving] = useTransition();

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const syncSystemTheme = () => {
      setSystemTheme(mediaQuery.matches ? "dark" : "light");
    };

    syncSystemTheme();
    mediaQuery.addEventListener("change", syncSystemTheme);

    return () => {
      mediaQuery.removeEventListener("change", syncSystemTheme);
    };
  }, []);

  useEffect(() => {
    if (persistToDatabase) {
      return;
    }

    const savedTheme = localStorage.getItem("kaziflow-theme");
    const savedPalette = localStorage.getItem("kaziflow-palette");

    if (
      savedTheme === "dark" ||
      savedTheme === "light" ||
      savedTheme === "system"
    ) {
      setThemeState(savedTheme);
    } else {
      setThemeState("system");
    }

    if (
      savedPalette === "invincible" ||
      savedPalette === "omniman" ||
      savedPalette === "viltrumite" ||
      savedPalette === "oliver"
    ) {
      setPaletteState(savedPalette);
    }
  }, [persistToDatabase]);

  const effectiveTheme = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    document.documentElement.dataset.theme = effectiveTheme;
    document.documentElement.dataset.themePreference = theme;
    document.documentElement.dataset.palette = palette;
    document.documentElement.classList.toggle(
      "dark",
      effectiveTheme === "dark",
    );
    localStorage.setItem("kaziflow-theme", theme);
    localStorage.setItem("kaziflow-palette", palette);
  }, [effectiveTheme, palette, theme]);

  const persistPreference = useCallback(
    (nextTheme: ThemeMode, nextPalette: ThemePalette) => {
      if (!persistToDatabase) {
        return;
      }

      startSaving(async () => {
        await saveThemePreference({
          theme: nextTheme,
          palette: nextPalette,
        });
      });
    },
    [persistToDatabase],
  );

  const setTheme = useCallback(
    (themeMode: ThemeMode) => {
      setThemeState(themeMode);
      persistPreference(themeMode, palette);
    },
    [palette, persistPreference],
  );

  const setPalette = useCallback(
    (themePalette: ThemePalette) => {
      setPaletteState(themePalette);
      persistPreference(theme, themePalette);
    },
    [persistPreference, theme],
  );

  const value = useMemo(
    () => ({
      theme,
      effectiveTheme,
      isDark: effectiveTheme === "dark",
      palette,
      palettes: paletteOptions,
      setTheme,
      setPalette,
      toggleTheme: () => setTheme(effectiveTheme === "dark" ? "light" : "dark"),
      isSaving,
    }),
    [effectiveTheme, isSaving, palette, setPalette, setTheme, theme],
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
