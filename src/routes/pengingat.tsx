import { createFileRoute } from "@tanstack/react-router";
import { Bell, BellRing, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/AppShell";
import { CitySelect, useCity } from "@/components/CitySelect";
import { useReminders } from "@/components/ReminderRunner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useNow } from "@/hooks/use-now";
import { LABEL, PRAYERS, REMINDER_OFFSET_MIN, fmtTime, getTodayTimes } from "@/lib/prayer";
import { playChime } from "@/lib/sound";

export const Route = createFileRoute("/pengingat")({
  head: () => ({
    meta: [
      { title: "Pengingat Adzan & Sholat — QuranKu Banjarmasin" },
      { name: "description", content: "Aktifkan notifikasi adzan dan pengingat 10 menit sebelum waktu sholat di Banjarmasin." },
      { property: "og:title", content: "Pengingat Adzan & Sholat" },
      { property: "og:description", content: "Notifikasi waktu sholat dan pengingat 10 menit sebelumnya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PengingatPage,
});

type Perm = NotificationPermission | "unsupported";

function PengingatPage() {
  const [settings, setSettings] = useReminders();
  const [city] = useCity();
  const now = useNow(60_000);
  const [perm, setPerm] = useState<Perm>("default");

  useEffect(() => {
    setPerm("Notification" in window ? Notification.permission : "unsupported");
  }, []);

  const askPermission = async () => {
    if (!("Notification" in window)) return;
    const p = await Notification.requestPermission();
    setPerm(p);
    if (p === "granted") toast.success("Notifikasi diizinkan");
  };

  const update = async (patch: Partial<typeof settings>) => {
    setSettings({ ...settings, ...patch });
    if (Object.values(patch).some(Boolean) && perm === "default") await askPermission();
  };

  const times = now ? getTodayTimes(city, now) : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageTitle title="Pengingat Sholat" subtitle="Bunyi dan notifikasi saat masuk waktu sholat, atau 10 menit sebelumnya.">
        <CitySelect />
      </PageTitle>

      <section className="divide-y divide-border rounded-3xl border border-border bg-card shadow-soft">
        <ToggleRow
          icon={<BellRing className="size-5" />}
          title="Adzan saat masuk waktu"
          desc="Bunyi + notifikasi tepat saat waktu Subuh, Dzuhur, Ashar, Maghrib, dan Isya."
          checked={settings.adzan}
          onChange={(v) => void update({ adzan: v })}
        />
        <ToggleRow
          icon={<Bell className="size-5" />}
          title={`Pengingat ${REMINDER_OFFSET_MIN} menit sebelum sholat`}
          desc="Supaya sempat berwudhu dan bersiap ke masjid."
          checked={settings.before10}
          onChange={(v) => void update({ before10: v })}
        />
      </section>

      <section className="flex flex-wrap items-center gap-3 rounded-3xl border border-border bg-accent p-5">
        <div className="flex-1 text-sm text-accent-foreground">
          {perm === "granted" && "Notifikasi HP/laptop sudah diizinkan."}
          {perm === "default" && "Izinkan notifikasi agar pengingat muncul walau Anda di tab lain."}
          {perm === "denied" && "Notifikasi diblokir browser. Pengingat tetap muncul di dalam aplikasi."}
          {perm === "unsupported" && "Browser ini tidak mendukung notifikasi. Pengingat tetap muncul di dalam aplikasi."}
        </div>
        {perm === "default" && (
          <Button variant="default" size="pill" onClick={() => void askPermission()}>
            Izinkan notifikasi
          </Button>
        )}
        <Button variant="outline" size="pill" onClick={() => playChime(true)}>
          <Volume2 /> Tes bunyi
        </Button>
      </section>

      <section className="rounded-3xl border border-border bg-card p-5 shadow-soft">
        <h2 className="text-lg font-semibold text-foreground">Jadwal pengingat hari ini</h2>
        <ul className="mt-3 divide-y divide-border/70">
          {PRAYERS.map((k) => (
            <li key={k} className="flex items-center justify-between py-3 text-sm">
              <span className="font-semibold text-foreground">{LABEL[k]}</span>
              <span className="flex gap-4 tabular-nums text-muted-foreground">
                <span className={settings.before10 ? "text-primary" : "line-through opacity-50"}>
                  {times ? fmtTime(new Date(times[k].getTime() - REMINDER_OFFSET_MIN * 60_000)) : "--:--"} ingat
                </span>
                <span className={settings.adzan ? "font-semibold text-foreground" : "line-through opacity-50"}>
                  {times ? fmtTime(times[k]) : "--:--"} adzan
                </span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          Pengingat berjalan selama QuranKu terbuka di browser (boleh di tab lain). Simpan ke layar utama HP agar mudah dibuka.
        </p>
      </section>
    </div>
  );
}

function ToggleRow(props: { icon: React.ReactNode; title: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-4 p-5">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">{props.icon}</span>
      <span className="flex-1">
        <span className="block font-semibold text-foreground">{props.title}</span>
        <span className="block text-sm text-muted-foreground">{props.desc}</span>
      </span>
      <Switch checked={props.checked} onCheckedChange={props.onChange} />
    </label>
  );
}
