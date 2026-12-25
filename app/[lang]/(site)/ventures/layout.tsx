import type { Metadata } from "next";
import Link from "next/link";
import { canAccessVentures } from "@/lib/ventures/auth";
import { venturesStorageMode } from "@/lib/ventures/store";
import { ventureSignOutAction } from "@/lib/ventures/actions";

export const metadata: Metadata = {
  title: { default: "Venture Studio", template: "%s · Venture Studio — Inefable Koumba" },
  description: "Private business operating system: projects, zoomable operations canvas, requirements, missing keys, tasks, and finances.",
  robots: { index: false, follow: false },
};

export default async function VenturesLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { allowed, localDevBypass } = await canAccessVentures();
  const storage = venturesStorageMode();

  return (
    <div lang="en" className="min-h-screen pt-[72px] md:pt-[84px]">
      <nav aria-label="Venture Studio" className="border-y border-line bg-ink-2/60">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3 md:px-10">
          <div className="flex items-center gap-4">
            <Link href={`/${lang}/ventures`} className="t-label text-fg transition-colors hover:text-momo">
              <span className="mr-2 text-momo">●</span>Venture Studio
            </Link>
            <span className="hidden t-label text-subtle sm:inline">
              Store: {storage === "turso" ? "Turso DB" : "Local JSON"}
            </span>
            {localDevBypass && (
              <span className="border border-momo/40 bg-momo/10 px-2 py-0.5 t-label text-momo">
                Local dev mode
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link href={`/${lang}/plan`} className="t-label text-subtle transition-colors hover:text-fg">
              Learning plan
            </Link>
            {allowed && !localDevBypass && (
              <form action={ventureSignOutAction}>
                <input type="hidden" name="lang" value={lang} />
                <button type="submit" className="t-label text-subtle transition-colors hover:text-thermal">
                  Sign out
                </button>
              </form>
            )}
          </div>
        </div>
      </nav>
      {children}
    </div>
  );
}
