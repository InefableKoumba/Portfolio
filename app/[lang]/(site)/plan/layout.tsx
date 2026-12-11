import type { Metadata } from "next";
import { isOwner } from "@/lib/plan/auth";
import PlanNav from "@/components/plan/PlanNav";

export const metadata: Metadata = {
  title: { default: "Learning plan", template: "%s · Learning plan — Inefable Koumba" },
  description:
    "A public tracker for a 20-month plan to become a deep systems and infrastructure engineer: January 2027 to August 2028.",
};

export default async function PlanLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const owner = await isOwner();
  return (
    <div lang="en" className="pt-[72px] md:pt-[84px]">
      <PlanNav locale={lang} owner={owner} />
      {children}
    </div>
  );
}
