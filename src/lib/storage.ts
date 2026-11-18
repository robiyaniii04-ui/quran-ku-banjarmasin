import { useCallback, useMemo, useSyncExternalStore } from "react";

/** Tiny localStorage-backed store shared across components (hydration-safe). */
const listeners = new Map<string, Set<() => void>>();

function emit(key: string) {
  listeners.get(key)?.forEach((l) => l());
}

function parse<T>(raw: string | null, fallback: T): T {
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  return parse(window.localStorage.getItem(key), fallback);
}

export function writeStore<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
  emit(key);
}

export function usePersisted<T>(key: string, fallback: T) {
  const subscribe = useCallback(
    (cb: () => void) => {
      let set = listeners.get(key);
      if (!set) {
        set = new Set();
        listeners.set(key, set);
      }
      set.add(cb);
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) cb();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        set!.delete(cb);
        window.removeEventListener("storage", onStorage);
      };
    },
    [key],
  );
  const raw = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(key),
    () => null,
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(() => parse(raw, fallback), [raw]);
  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = readStore(key, fallback);
      const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      writeStore(key, v);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, setValue] as const;
}

export const KEYS = {
  theme: "qk:theme",
  city: "qk:city",
  arabicSize: "qk:arabic-size",
  showLatin: "qk:show-latin",
  showTranslation: "qk:show-translation",
  lastRead: "qk:last-read",
  bookmarks: "qk:bookmarks",
  reminders: "qk:reminders",
  tasbih: "qk:tasbih",
} as const;

export type ThemeMode = "light" | "dark";
export type LastRead = { nomor: number; namaLatin: string; ayat: number; at: number };
export type Bookmark = { nomor: number; namaLatin: string; ayat: number; at: number };
export type ReminderSettings = { adzan: boolean; before10: boolean };
