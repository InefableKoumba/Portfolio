import type { Dictionary } from "@/app/[lang]/dictionaries";

type Entry = {
  kind: "work" | "school";
  period: string;
  title: string;
  sub: string;
  detail: string;
  ongoing: boolean;
};

const isOngoing = (period: string) => /present|présent|en cours|current/i.test(period);

export default function Ledger({
  about,
  ui,
  spoken,
}: {
  about: Dictionary["about"];
  ui: Dictionary["ledger"];
  spoken: string[];
}) {
  const entries: Entry[] = [
    ...about.experience.map((e) => ({
      kind: "work" as const,
      period: e.period,
      title: e.company,
      sub: e.role,
      detail: e.desc,
      ongoing: isOngoing(e.period),
    })),
    ...about.education.map((e) => ({
      kind: "school" as const,
      period: e.period,
      title: e.school,
      sub: `${e.degree} · ${e.location}`,
      detail: "",
      ongoing: isOngoing(e.period),
    })),
  ];

  return (
    <div className="mt-12">
      {/* Main timeline rows — clean hairline list matching Contact */}
      <ol className="border-t border-line-strong">
        {entries.map((e, i) => (
          <li
            key={`${e.title}-${i}`}
            className="grid gap-3 border-b border-line py-6 md:grid-cols-[200px_1.1fr_1.3fr_auto] md:items-baseline md:gap-8 md:py-7"
          >
            <div className="flex items-baseline gap-3 t-label text-subtle">
              <span className="text-momo">{String(i + 1).padStart(2, "0")}</span>
              <span>{e.period}</span>
            </div>

            <div>
              <p className="t-label text-subtle">{e.kind === "work" ? ui.kind_work : ui.kind_school}</p>
              <h3 className="mt-1 text-xl font-medium text-fg">{e.title}</h3>
              <p className="mt-0.5 text-[15px] text-muted">{e.sub}</p>
            </div>

            <p className="text-[15px] leading-relaxed text-muted">{e.detail}</p>

            <div className="flex items-center gap-2 t-label md:justify-end">
              {e.ongoing ? (
                <span className="inline-flex items-center gap-2 text-ok">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ok" />
                  {ui.ongoing}
                </span>
              ) : (
                <span className="text-subtle">{ui.closed}</span>
              )}
            </div>
          </li>
        ))}
      </ol>

      {/* Certifications & Languages — clean two-column hairline lists */}
      <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <h3 className="t-label text-subtle">{ui.certs_title}</h3>
          <ul className="mt-5 border-t border-line-strong">
            {about.certifications.map((c, i) => (
              <li
                key={c.name}
                className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line py-4"
              >
                <div className="flex items-baseline gap-4">
                  <span className="t-label w-6 text-subtle">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[16px] text-fg">{c.name}</span>
                </div>
                <span className="t-label text-momo">{c.issuer}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="t-label text-subtle">{ui.spoken_title}</h3>
          <ul className="mt-5 border-t border-line-strong">
            {spoken.map((s, i) => {
              const [lang, level] = s.split(" — ");
              return (
                <li
                  key={s}
                  className="flex items-baseline justify-between gap-4 border-b border-line py-4"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="t-label w-6 text-subtle">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[16px] text-fg">{lang}</span>
                  </div>
                  <span className="t-label text-subtle">{level}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
