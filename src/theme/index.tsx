import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SystemUI from "expo-system-ui";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Platform, useColorScheme } from "react-native";

import { darkTheme, lightTheme, type Theme, type ThemeMode } from "./tokens";

const STORAGE_KEY = "finance-manager:theme";

type ThemeContextValue = {
  theme: Theme;
  mode: ThemeMode;
  resolvedMode: "light" | "dark";
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemMode = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored === "light" || stored === "dark" || stored === "system") {
          setModeState(stored);
        }
      })
      .finally(() => setReady(true));
  }, []);

  const resolvedMode: "light" | "dark" =
    mode === "system" ? (systemMode === "light" ? "light" : "dark") : mode;

  const theme = resolvedMode === "dark" ? darkTheme : lightTheme;

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    void AsyncStorage.setItem(STORAGE_KEY, next);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.body.style.backgroundColor = theme.colors.background;
      document.documentElement.style.colorScheme = resolvedMode;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", theme.colors.background);
    } else {
      void SystemUI.setBackgroundColorAsync(theme.colors.background);
    }
  }, [ready, resolvedMode, theme.colors.background]);

  const value = useMemo(
    () => ({ theme, mode, resolvedMode, setMode }),
    [theme, mode, resolvedMode, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme debe usarse dentro de ThemeProvider");
  return ctx;
}

export { darkTheme, lightTheme };
export type { Theme, ThemeMode };
