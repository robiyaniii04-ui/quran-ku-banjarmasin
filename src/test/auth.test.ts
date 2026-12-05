import { webcrypto } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AUTH_KEYS, enterGuest, loginLocal, loginSchema, logoutLocal, registerLocal, registerSchema } from "@/lib/auth";
import { readStore } from "@/lib/storage";

const registration = { name: "Rahimah", email: "rahimah@example.com", password: "uji123456", confirmPassword: "uji123456" };

beforeEach(() => {
  window.localStorage.clear();
  vi.spyOn(window, "crypto", "get").mockReturnValue(webcrypto as unknown as Crypto);
});

describe("Local dummy accounts", () => {
  it("accepts demo@quranku.com with password 123456", async () => {
    const session = await loginLocal({ email: "demo@quranku.com", password: "123456" });
    expect(session).toEqual({ kind: "user", user: { name: "Pengguna Demo", email: "demo@quranku.com" } });
  });
  it("rejects incorrect email or password", async () => {
    await expect(loginLocal({ email: "demo@quranku.com", password: "wrong" })).rejects.toThrow("Email atau password salah");
    await expect(loginLocal({ email: "other@example.com", password: "123456" })).rejects.toThrow("Email atau password salah");
    expect(readStore(AUTH_KEYS.session, null)).toBeNull();
  });
  it("requires both email and password", () => {
    expect(loginSchema.safeParse({ email: "", password: "123456" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "demo@quranku.com", password: "" }).success).toBe(false);
  });
  it("requires a full name and matching password confirmation", () => {
    expect(registerSchema.safeParse({ ...registration, name: "" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...registration, confirmPassword: "different" }).success).toBe(false);
  });
  it("registers and signs in immediately with the full name", async () => {
    const session = await registerLocal(registration);
    expect(session).toEqual({ kind: "user", user: { name: "Rahimah", email: "rahimah@example.com" } });
    expect(readStore(AUTH_KEYS.session, null)).toEqual(session);
    const saved = window.localStorage.getItem(AUTH_KEYS.accounts);
    expect(saved).not.toContain("uji123456");
    logoutLocal();
    expect(await loginLocal({ email: registration.email, password: registration.password })).toEqual(session);
  });
  it("keeps a session in localStorage until logout without deleting accounts or bookmarks", async () => {
    await registerLocal(registration);
    window.localStorage.setItem("qk:bookmarks", "[]");
    expect(JSON.parse(window.localStorage.getItem(AUTH_KEYS.session) ?? "null")).toMatchObject({ kind: "user" });
    logoutLocal();
    expect(readStore(AUTH_KEYS.session, null)).toBeNull();
    expect(window.localStorage.getItem(AUTH_KEYS.accounts)).not.toBeNull();
    expect(window.localStorage.getItem("qk:bookmarks")).toBe("[]");
  });
  it("lets a guest enter without creating an account", () => {
    enterGuest();
    expect(readStore(AUTH_KEYS.session, null)).toEqual({ kind: "guest" });
    expect(readStore(AUTH_KEYS.accounts, [])).toEqual([]);
  });
  it("rejects duplicate and reserved demo emails", async () => {
    await registerLocal(registration);
    await expect(registerLocal({ ...registration, email: "RAHIMAH@example.com" })).rejects.toThrow("Email sudah terdaftar");
    await expect(registerLocal({ ...registration, email: "demo@quranku.com" })).rejects.toThrow("Email sudah terdaftar");
  });
});