import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

// Owner gate: a passphrase in PLAN_OWNER_SECRET, exchanged for an httpOnly cookie holding an expiry
// signed with HMAC-SHA256. Without the env var, nobody can sign in and the tracker is read-only.

const COOKIE = "plan_owner";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const secret = () => process.env.PLAN_OWNER_SECRET || null;
export const ownerEnabled = () => secret() !== null;

const sign = (key: string, exp: number) => createHmac("sha256", key).update(`plan-owner.${exp}`).digest("base64url");

const sameText = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export async function isOwner(): Promise<boolean> {
  // Plan pages depend on the request (owner cookie, today's date, live progress): never prerender them.
  await connection();
  const key = secret();
  if (!key) return false;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [expStr, sig] = raw.split(".");
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now() / 1000 || !sig) return false;
  return sameText(sig, sign(key, exp));
}

/** Throws unless the request carries a valid owner cookie. Call at the top of every mutation. */
export async function requireOwner(): Promise<void> {
  if (!(await isOwner())) throw new Error("Unauthorized");
}

export async function signIn(passphrase: string): Promise<boolean> {
  const key = secret();
  if (!key || !sameText(passphrase, key)) return false;
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  (await cookies()).set(COOKIE, `${exp}.${sign(key, exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
  return true;
}

export async function signOut(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
