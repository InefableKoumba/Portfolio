"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Ticket from "@/components/ui/Ticket";
import Stamp from "@/components/ui/Stamp";
import { btnPrimaryDense, wrap } from "@/components/ui/styles";

type Copy = { stamp: string; title: string; body: string; url: string; back: string; stub: string };

/** Locale comes from the URL, since not-found pages get no params. */
export default function NotFoundView({ copy }: { copy: { en: Copy; fr: Copy } }) {
  const pathname = usePathname() ?? "/";
  const locale = pathname.startsWith("/en") ? "en" : "fr";
  const c = copy[locale];

  return (
    <section className={`${wrap} py-16 md:py-24`}>
      <Ticket
        className="max-w-[560px]"
        label={c.stub}
        action={<Link href={`/${locale}`} className={btnPrimaryDense}>{c.back}</Link>}
      >
        <Stamp label={c.stamp} detail="404" tone="red" className="float-end ms-4 mt-2" />
        <h1 className="t-display text-[clamp(40px,8vw,60px)]">{c.title}</h1>
        <p className="mt-4 clear-both text-[17px] text-subtle">{c.body}</p>
        <p className="mt-4 flex gap-3 border-t border-line pt-3 t-small">
          <span className="font-bold text-subtle">{c.url}</span>
          <span className="min-w-0 break-all">{pathname}</span>
        </p>
      </Ticket>
    </section>
  );
}
