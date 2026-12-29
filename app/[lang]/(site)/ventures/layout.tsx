import type { Metadata } from "next";
import Link from "next/link";
import { canAccessVentures } from "@/lib/ventures/auth";
import { venturesStorageMode } from "@/lib/ventures/store";
import { chip } from "@/components/ui/styles";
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
    <div lang="en" className="pb-20">
      <nav aria-label="Venture Studio" className="border-b border-line bg-sheet">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-2 md:px-6">
          <div className="flex items-center gap-4">
            <Link href={`/${lang}/ventures`} className="inline-flex min-h-9 items-center t-display text-[22px] leading-none hover:text-carbon">
              Venture studio
            </Link>
            <span className="hidden t-small text-subtle sm:inline">
              Store: {storage === "turso" ? "Turso DB" : "Local JSON"}
            </span>
            {localDevBypass && (
              <span className={`${chip} bg-canary`}>
                Local dev mode
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link href={`/${lang}/plan`} className="t-label text-subtle transition-colors hover:text-ink">
              Learning plan
            </Link>
            {allowed && !localDevBypass && (
              <form action={ventureSignOutAction}>
                <input type="hidden" name="lang" value={lang} />
                <button type="submit" className="t-label text-subtle transition-colors hover:text-red">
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
