import { createFileRoute } from "@tanstack/react-router";

import { AuthPage } from "@/components/AuthPage";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "Masuk — Anisa hayun" },
    { name: "description", content: "Masuk ke Anisa hayun atau lanjutkan sebagai tamu untuk membaca Al-Qur'an dan melihat jadwal sholat." },
    { property: "og:title", content: "Masuk — Anisa hayun" },
    { property: "og:description", content: "Masuk ke akun Anisa hayun atau lanjutkan sebagai tamu." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: LoginPage,
});

function LoginPage() { return <AuthPage mode="login" />; }