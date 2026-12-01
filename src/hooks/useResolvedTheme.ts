import { useEffect, useState } from "react";
import type { ThemeMode } from "../types";

const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

export function useResolvedTheme(mode: ThemeMode): "light" | "dark" {
  const [systemDark, setSystemDark] = useState(() => darkQuery().matches);

  useEffect(() => {
    const mq = darkQuery();
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  if (mode === "system") return systemDark ? "dark" : "light";
  return mode;
}
