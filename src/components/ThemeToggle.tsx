import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { KEYS, type ThemeMode, usePersisted } from "@/lib/storage";

export function useTheme() {
  return usePersisted<ThemeMode>(KEYS.theme, "light");
}

/** Keeps the <html> class in sync with the saved theme. Mount once. */
export function ThemeSync() {
  const [theme] = useTheme();
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  return null;
}

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useTheme();
  const dark = theme === "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      aria-label={dark ? "Mode terang" : "Mode malam"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}

/** Inline script for <head>: applies dark mode before paint to avoid a flash. */
export const THEME_INIT_SCRIPT = `try{if(JSON.parse(localStorage.getItem("${KEYS.theme}"))==="dark")document.documentElement.classList.add("dark")}catch(e){}`;
