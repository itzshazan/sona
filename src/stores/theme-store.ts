import { create } from "zustand";

export type ThemeMode = "dark" | "light";

interface ThemeState {
  mode: ThemeMode;
  toggle: () => void;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  mode: "dark",

  toggle: () =>
    set((state) => {
      const next = state.mode === "dark" ? "light" : "dark";
      applyTheme(next);
      return { mode: next };
    }),

  setMode: (mode) => {
    applyTheme(mode);
    set({ mode });
  },
}));

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  if (mode === "light") {
    root.setAttribute("data-theme", "light");
  } else {
    root.removeAttribute("data-theme");
  }

  // Persist preference
  try {
    localStorage.setItem("synora-theme", mode);
  } catch {
    // SSR or storage unavailable
  }
}

// Initialize from localStorage on load
if (typeof window !== "undefined") {
  try {
    const saved = localStorage.getItem("synora-theme") as ThemeMode | null;
    if (saved === "light") {
      useThemeStore.getState().setMode("light");
    }
  } catch {
    // Ignore
  }
}
