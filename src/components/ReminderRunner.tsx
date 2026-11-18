import { useEffect } from "react";
import { toast } from "sonner";

import { useCity } from "@/components/CitySelect";
import { getDayTimes, getReminderEvents, witaDate, type ReminderEvent } from "@/lib/prayer";
import { playChime } from "@/lib/sound";
import { KEYS, type ReminderSettings, usePersisted } from "@/lib/storage";

export function useReminders() {
  return usePersisted<ReminderSettings>(KEYS.reminders, { adzan: false, before10: false });
}

function fire(e: ReminderEvent) {
  const isAdzan = e.key.endsWith("adzan");
  toast(e.title, { description: e.body, duration: 20_000 });
  playChime(isAdzan);
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(e.title, { body: e.body, icon: "/favicon.ico", tag: e.key });
    } catch {
      /* some mobile browsers only allow notifications from a service worker */
    }
  }
}

/** Checks reminder moments while the app is open. Mount once in the root. */
export function ReminderRunner() {
  const [settings] = useReminders();
  const [city] = useCity();
  useEffect(() => {
    if (!settings.adzan && !settings.before10) return;
    const FIRED = "qk:fired";
    const fired = new Set<string>(JSON.parse(sessionStorage.getItem(FIRED) ?? "[]") as string[]);
    const tick = () => {
      const now = new Date();
      const { y, m, d } = witaDate(now);
      const events = getReminderEvents(getDayTimes(city, y, m, d), settings, `${y}-${m}-${d}`);
      for (const e of events) {
        const diff = now.getTime() - e.at.getTime();
        if (diff >= 0 && diff < 90_000 && !fired.has(e.key)) {
          fired.add(e.key);
          sessionStorage.setItem(FIRED, JSON.stringify([...fired]));
          fire(e);
        }
      }
    };
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, [settings, city]);
  return null;
}
