import { createFileRoute } from "@tanstack/react-router";

import { AuthPage } from "@/components/AuthPage";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [
    { title: "Daftar Akun — Anisa hayun" },
    { name: "description", content: "Daftar akun lokal Anisa hayun dengan nama lengkap untuk menikmati Beranda pribadi di perangkat Anda." },
    { property: "og:title", content: "Daftar Akun — Anisa hayun" },
    { property: "og:description", content: "Buat akun lokal Anisa hayun dan lanjutkan langsung ke Beranda." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: RegisterPage,
});

function RegisterPage() { return <AuthPage mode="register" />; }