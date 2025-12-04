/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react";

type ThemeName = "synthwave";

interface ThemeDefinition {
  name: ThemeName;
  variables: Record<string, string>;
}

const synthwaveTheme: ThemeDefinition = {
  name: "synthwave",
  variables: {
    "--color-bg": "#0B1021",
    "--color-surface": "#111827",
    "--color-surface-2": "#1F2937",
    "--color-primary": "#7C3AED",
    "--color-secondary": "#EC4899",
    "--color-accent": "#22D3EE",
    "--color-text": "#E5E7EB",
    "--color-muted": "#9CA3AF",
    "--color-border": "#1F2937",
    "--color-success": "#10B981",
    "--color-warning": "#F59E0B",
    "--color-danger": "#EF4444",
    "--shadow-glow": "0 0 18px #7C3AED55",
    "--radius": "12px"
  }
};

const themes: Record<ThemeName, ThemeDefinition> = {
  synthwave: synthwaveTheme
};

interface ThemeContextValue {
  theme: ThemeDefinition;
  setTheme: (name: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function applyThemeVariables(vars: Record<string, string>) {
  const root = document.documentElement;
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}

// eslint-disable-next-line react-refresh/only-export-components
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>("synthwave");

  useEffect(() => {
    applyThemeVariables(themes[themeName].variables);
    document.body.dataset.theme = themeName;
  }, [themeName]);

  const value = useMemo(
    () => ({
      theme: themes[themeName],
      setTheme: setThemeName
    }),
    [themeName]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
