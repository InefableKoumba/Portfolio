import type { Metadata } from "next";
import { isOwner, ownerEnabled } from "@/lib/plan/auth";
import { Card } from "@/components/plan/ui";
import { Backup, SignInForm, SignOutForm } from "@/components/plan/OwnerForms";
import PlanHeader from "../PlanHeader";
import { wrap } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Owner", robots: { index: false } };

export default async function OwnerPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const owner = await isOwner();

  return (
    <>
      <PlanHeader title={owner ? "Signed in" : "Sign in"} />
      <div className={`${wrap} grid gap-5`}>
        {!ownerEnabled() ? (
          <Card label="Editing is off">
            <p className="text-subtle">
              Set <code className="font-mono text-ink">PLAN_OWNER_SECRET</code> in the environment to enable owner sign-in. Until then the
              tracker is read-only.
            </p>
          </Card>
        ) : owner ? (
          <>
            <Card label="Session">
              <p className="mb-4 text-subtle">You can log days, tick items, write notes and reschedule from the plan pages.</p>
              <SignOutForm locale={lang} />
            </Card>
            <Card label="Backup">
              <Backup locale={lang} />
            </Card>
          </>
        ) : (
          <Card label="Owner sign-in">
            <SignInForm locale={lang} />
          </Card>
        )}
      </div>
    </>
  );
}
