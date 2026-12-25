import "server-only";
import { isOwner, ownerEnabled, signIn, signOut } from "@/lib/plan/auth";

export const ventureAuthEnabled = ownerEnabled;
export const ventureSignIn = signIn;
export const ventureSignOut = signOut;

/** True if signed in with the owner cookie, OR in local development when PLAN_OWNER_SECRET is unset. */
export async function canAccessVentures(): Promise<{ allowed: boolean; localDevBypass: boolean }> {
  if (await isOwner()) return { allowed: true, localDevBypass: false };
  if (process.env.NODE_ENV !== "production" && !ownerEnabled()) {
    return { allowed: true, localDevBypass: true };
  }
  return { allowed: false, localDevBypass: false };
}

export async function requireVentureOwner(): Promise<void> {
  const { allowed } = await canAccessVentures();
  if (!allowed) throw new Error("Unauthorized");
}
