import { notFound } from "next/navigation";
import { canAccessVentures, ventureAuthEnabled } from "@/lib/ventures/auth";
import { ventureStore } from "@/lib/ventures/store";
import VentureGate from "@/components/ventures/VentureGate";
import VentureWorkspace from "@/components/ventures/VentureWorkspace";

export default async function VentureDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang, id } = await params;
  const { allowed } = await canAccessVentures();

  if (!allowed) {
    return <VentureGate lang={lang} authConfigured={ventureAuthEnabled()} />;
  }

  const venture = await ventureStore.get(id);
  if (!venture) notFound();

  return <VentureWorkspace initialVenture={venture} lang={lang} />;
}
