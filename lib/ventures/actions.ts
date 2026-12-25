"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries";
import { requireVentureOwner, ventureSignIn, ventureSignOut } from "./auth";
import { createStarterVenture } from "./metrics";
import { ventureStore } from "./store";
import type { Currency, Venture } from "./types";

export type VentureActionResult = { error?: string; id?: string };

const CURRENCIES: Currency[] = ["XAF", "EUR", "USD"];

export async function ventureSignInAction(_prev: VentureActionResult, form: FormData): Promise<VentureActionResult> {
  const lang = String(form.get("lang") ?? "en");
  const ok = await ventureSignIn(String(form.get("passphrase") ?? ""));
  if (!ok) return { error: "Invalid passphrase." };
  redirect(`/${hasLocale(lang) ? lang : "en"}/ventures`);
}

export async function ventureSignOutAction(form: FormData): Promise<void> {
  const lang = String(form.get("lang") ?? "en");
  await ventureSignOut();
  redirect(`/${hasLocale(lang) ? lang : "en"}/ventures`);
}

export async function createVentureAction(_prev: VentureActionResult, form: FormData): Promise<VentureActionResult> {
  try {
    await requireVentureOwner();
  } catch {
    return { error: "Sign in as the owner to create projects." };
  }

  const name = String(form.get("name") ?? "").trim();
  const tagline = String(form.get("tagline") ?? "").trim();
  const rawCurrency = String(form.get("currency") ?? "XAF") as Currency;
  const currency: Currency = CURRENCIES.includes(rawCurrency) ? rawCurrency : "XAF";
  const lang = String(form.get("lang") ?? "en");

  if (!name || name.length > 100) {
    return { error: "Project name is required (max 100 characters)." };
  }

  const venture = createStarterVenture(name, tagline, currency);
  try {
    await ventureStore.save(venture);
  } catch (e) {
    console.error("[ventures] create failed:", e);
    return { error: "Could not save project. Check storage configuration." };
  }

  revalidatePath("/[lang]/ventures", "layout");
  redirect(`/${hasLocale(lang) ? lang : "en"}/ventures/${venture.id}`);
}

export async function saveVentureAction(venture: Venture): Promise<VentureActionResult> {
  try {
    await requireVentureOwner();
    if (!venture?.id || !venture.name?.trim()) {
      return { error: "Project name cannot be empty." };
    }
    await ventureStore.save(venture);
  } catch (e) {
    if (e instanceof Error && e.message === "Unauthorized") {
      return { error: "Sign in as the owner to edit." };
    }
    console.error("[ventures] save failed:", e);
    return { error: "Could not save changes. Try again." };
  }
  revalidatePath("/[lang]/ventures", "layout");
  return { id: venture.id };
}

export async function deleteVentureAction(id: string, lang: string): Promise<VentureActionResult> {
  try {
    await requireVentureOwner();
    if (!id) return { error: "Missing project id." };
    await ventureStore.remove(id);
  } catch (e) {
    if (e instanceof Error && e.message === "Unauthorized") {
      return { error: "Sign in as the owner to delete." };
    }
    console.error("[ventures] delete failed:", e);
    return { error: "Could not delete project." };
  }
  revalidatePath("/[lang]/ventures", "layout");
  redirect(`/${hasLocale(lang) ? lang : "en"}/ventures`);
}
