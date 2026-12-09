import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

export const cookieName = "pw-homepage-preview";
export function accessCode() { return process.env.HOMEPAGE_PREVIEW_CODE || "8584991"; }
function signature(value: string) {
  const secret = process.env.HOMEPAGE_PREVIEW_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("Preview signing is not configured.");
  return createHmac("sha256", secret).update(value).digest("hex");
}
export function newSession() { const expiry = String(Date.now() + 8 * 60 * 60 * 1000); return `${expiry}.${signature(expiry)}`; }
export async function authorized() {
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return false;
  const [expiry, hash] = value.split(".");
  if (!expiry || !hash || Number(expiry) <= Date.now()) return false;
  const expected = signature(expiry);
  return hash.length === expected.length && timingSafeEqual(Buffer.from(hash), Buffer.from(expected));
}
export function storage() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Shared draft storage is not configured.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) } }).storage;
}
export const bucket = "homepage-preview";
