import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, LoaderCircle, LogIn, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Logo } from "@/components/AppShell";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { enterGuest, loginLocal, loginSchema, registerLocal, registerSchema } from "@/lib/auth";

type Field = "name" | "email" | "password" | "confirmPassword";
const FIELDS: { key: Field; label: string; autoComplete: string; placeholder: string }[] = [
  { key: "name", label: "Nama Lengkap", autoComplete: "name", placeholder: "Nama lengkap Anda" },
  { key: "email", label: "Email", autoComplete: "email", placeholder: "nama@email.com" },
  { key: "password", label: "Password", autoComplete: "current-password", placeholder: "Masukkan password" },
  { key: "confirmPassword", label: "Konfirmasi Password", autoComplete: "new-password", placeholder: "Ulangi password" },
];

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const registering = mode === "register";
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setMessage("");
    const result = (registering ? registerSchema : loginSchema).safeParse(values);
    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      if (registering) await registerLocal(values);
      else await loginLocal(values);
      await navigate({ to: "/", replace: true });
    } catch (error) {
      const known = ["Email atau password salah", "Email sudah terdaftar. Silakan masuk.", "Data akun tidak dapat dibaca. Coba gunakan akun demo atau masuk sebagai tamu."];
      setMessage(error instanceof Error && known.includes(error.message) ? error.message : "Akun belum dapat disimpan. Pastikan penyimpanan browser diizinkan, lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  async function guest() {
    try {
      enterGuest();
      await navigate({ to: "/", replace: true });
    } catch {
      setMessage("Tidak dapat masuk. Pastikan penyimpanan browser diizinkan, lalu coba lagi.");
    }
  }

  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center px-5 py-10">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-gold-gradient" />
          <h1 className="text-3xl font-semibold leading-tight tracking-normal text-foreground">
            {registering ? "Daftar Akun" : "Selamat Datang Kembali"}
          </h1>
        </div>
        <form onSubmit={submit} noValidate className="space-y-4">
          {FIELDS.filter((field) => registering || field.key === "email" || field.key === "password").map((field) => {
            const password = field.key === "password" || field.key === "confirmPassword";
            return (
              <div key={field.key}>
                <label htmlFor={field.key} className="mb-2 block text-sm font-semibold text-foreground">{field.label}</label>
                <div className="relative">
                  <Input
                    id={field.key}
                    name={field.key}
                    type={password ? visible ? "text" : "password" : field.key === "email" ? "email" : "text"}
                    autoComplete={password && registering ? "new-password" : field.autoComplete}
                    autoCapitalize={field.key === "email" ? "none" : undefined}
                    maxLength={field.key === "name" ? 100 : field.key === "email" ? 255 : 128}
                    placeholder={field.placeholder}
                    value={values[field.key]}
                    disabled={busy}
                    required
                    aria-invalid={Boolean(errors[field.key])}
                    aria-describedby={errors[field.key] ? `${field.key}-error` : undefined}
                    className={`h-12 bg-card ${password ? "pr-12" : ""} ${errors[field.key] ? "border-destructive" : ""}`}
                    onChange={(event) => {
                      setValues((previous) => ({ ...previous, [field.key]: event.target.value }));
                      setErrors((previous) => ({ ...previous, [field.key]: "" }));
                      setMessage("");
                    }}
                  />
                  {password && <Button type="button" variant="ghost" size="icon" className="absolute right-1.5 top-1.5 text-muted-foreground" aria-label={visible ? "Sembunyikan password" : "Tampilkan password"} title={visible ? "Sembunyikan password" : "Tampilkan password"} onClick={() => setVisible((value) => !value)} disabled={busy}>
                    {visible ? <EyeOff /> : <Eye />}
                  </Button>}
                </div>
                {errors[field.key] && <p id={`${field.key}-error`} role="alert" className="mt-1.5 text-sm text-destructive">{errors[field.key]}</p>}
              </div>
            );
          })}
          {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
          <Button type="submit" disabled={busy} className="h-12 w-full text-base">
            {busy ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : registering ? <UserPlus /> : <LogIn />}
            {busy ? "Memproses…" : registering ? "Daftar" : "Masuk"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm leading-relaxed text-muted-foreground">
          {registering ? "Sudah punya akun? " : "Belum punya akun? "}
          <Link to={registering ? "/login" : "/register"} className="font-semibold text-primary underline-offset-4 hover:underline">
            {registering ? "Masuk di sini" : "Daftar di sini"}
          </Link>
        </p>
        {!registering && <div className="mt-6 border-t border-border pt-6"><Button variant="outline" disabled={busy} onClick={guest} className="h-12 w-full">Masuk sebagai Tamu</Button></div>}
      </div>
    </main>
  );
}