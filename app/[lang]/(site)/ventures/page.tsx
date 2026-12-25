import { canAccessVentures, ventureAuthEnabled } from "@/lib/ventures/auth";
import { ventureStore } from "@/lib/ventures/store";
import VentureGate from "@/components/ventures/VentureGate";
import VentureHub from "@/components/ventures/VentureHub";

export default async function VenturesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const { allowed } = await canAccessVentures();

  if (!allowed) {
    return <VentureGate lang={lang} authConfigured={ventureAuthEnabled()} />;
  }

  const ventures = await ventureStore.list();
  return <VentureHub ventures={ventures} lang={lang} />;
}
