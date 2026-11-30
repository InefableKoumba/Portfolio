import Link from "next/link";
import type { Dictionary } from "@/app/[lang]/dictionaries";

interface FooterProps {
  dict: Dictionary["footer"];
  locale: "en" | "fr";
}

export default function Footer({ dict, locale }: FooterProps) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-[1120px] px-6 md:px-10 py-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-sm text-subtle">
        <p>{dict.copyright}</p>
        <div className="flex items-center gap-6">
          <Link href={`/${locale}/legal`} className="hover:text-fg transition-colors">
            {dict.legal}
          </Link>
          <a href="#top" className="hover:text-fg transition-colors">
            {dict.back_to_top} ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
