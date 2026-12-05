import { z } from "zod";

import { readStore, usePersisted, writeStore } from "@/lib/storage";

export const AUTH_KEYS = { accounts: "qk:local-accounts", session: "qk:local-session" } as const;
const emailSchema = z.string().trim().min(1, "Email wajib diisi").email("Format email tidak valid").max(255, "Email terlalu panjang").transform((value) => value.toLowerCase());
const passwordSchema = z.string().min(1, "Password wajib diisi").max(128, "Password maksimal 128 karakter");
export const loginSchema = z.object({ email: emailSchema, password: passwordSchema });
export const registerSchema = z.object({
  name: z.string().trim().min(1, "Nama lengkap wajib diisi").max(100, "Nama maksimal 100 karakter"),
  email: emailSchema,
  password: passwordSchema.min(6, "Password minimal 6 karakter"),
  confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
}).refine((value) => value.password === value.confirmPassword, { message: "Konfirmasi password tidak cocok", path: ["confirmPassword"] });

const userSchema = z.object({ name: z.string().min(1).max(100), email: z.string().email().max(255) });
const sessionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("user"), user: userSchema }),
  z.object({ kind: z.literal("guest") }),
]);
const accountSchema = userSchema.extend({ salt: z.string().regex(/^[a-f0-9]{32}$/), passwordHash: z.string().regex(/^[a-f0-9]{64}$/) });
export type LocalSession = z.infer<typeof sessionSchema>;
type Account = z.infer<typeof accountSchema>;

function accounts(): Account[] {
  const result = z.array(accountSchema).safeParse(readStore<unknown>(AUTH_KEYS.accounts, []));
  if (!result.success) throw new Error("Data akun tidak dapat dibaca. Coba gunakan akun demo atau masuk sebagai tamu.");
  return result.data;
}

function hex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password: string, salt: string) {
  const key = await window.crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await window.crypto.subtle.deriveBits({ name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 100_000, hash: "SHA-256" }, key, 256);
  return hex(new Uint8Array(bits));
}

export async function loginLocal(input: unknown) {
  const data = loginSchema.parse(input);
  // Intentionally public demo credentials, not a real authentication service.
  if (data.email === "demo@quranku.com" && data.password === "123456") {
    const session: LocalSession = { kind: "user", user: { name: "Pengguna Demo", email: data.email } };
    writeStore(AUTH_KEYS.session, session);
    return session;
  }
  const account = accounts().find((item) => item.email === data.email);
  if (!account || await hashPassword(data.password, account.salt) !== account.passwordHash) {
    throw new Error("Email atau password salah");
  }
  const session: LocalSession = { kind: "user", user: { name: account.name, email: account.email } };
  writeStore(AUTH_KEYS.session, session);
  return session;
}

export async function registerLocal(input: unknown) {
  const data = registerSchema.parse(input);
  const existing = accounts();
  if (data.email === "demo@quranku.com" || existing.some((account) => account.email === data.email)) {
    throw new Error("Email sudah terdaftar. Silakan masuk.");
  }
  const salt = hex(window.crypto.getRandomValues(new Uint8Array(16)));
  const passwordHash = await hashPassword(data.password, salt);
  // Re-read after asynchronous hashing so another tab's registrations are preserved.
  const latest = accounts();
  if (latest.some((account) => account.email === data.email)) throw new Error("Email sudah terdaftar. Silakan masuk.");
  writeStore(AUTH_KEYS.accounts, [...latest, { name: data.name, email: data.email, salt, passwordHash }]);
  const session: LocalSession = { kind: "user", user: { name: data.name, email: data.email } };
  writeStore(AUTH_KEYS.session, session);
  return session;
}

export function enterGuest() {
  writeStore<LocalSession>(AUTH_KEYS.session, { kind: "guest" });
}

export function logoutLocal() {
  writeStore(AUTH_KEYS.session, null);
}

export function useLocalSession(): LocalSession | null {
  const [stored] = usePersisted<unknown>(AUTH_KEYS.session, null);
  const result = sessionSchema.safeParse(stored);
  return result.success ? result.data : null;
}