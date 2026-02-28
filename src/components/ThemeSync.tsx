"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/stores/theme-store";

/**
 * Client component that syncs the theme store's mode with the
 * `data-theme` attribute on <html>, and toggles the `dark` class.
 * Must be rendered inside <body> (cannot be in <html>).
 */
export function ThemeSync() {
  const mode = useThemeStore((s) => s.mode);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === "light") {
      root.setAttribute("data-theme", "light");
      root.classList.remove("dark");
    } else {
      root.removeAttribute("data-theme");
      root.classList.add("dark");
    }
  }, [mode]);

  return null;
}
