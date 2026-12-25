import type { Dictionary } from "@/app/[lang]/dictionaries";

export default function Skills({ domains }: { domains: Dictionary["skills"]["domains"] }) {
  return (
    <ol className="mt-12 border-t border-line-strong">
      {domains.map((d, i) => (
        <li
          key={d.id}
          className="grid gap-5 border-b border-line py-7 md:grid-cols-[260px_1fr] md:items-start md:gap-10 lg:grid-cols-[340px_1fr]"
        >
          <div>
            <div className="flex items-baseline gap-3">
              <span className="t-label text-momo">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="text-xl font-medium text-fg">{d.title}</h3>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">{d.desc}</p>
          </div>

          <ul className="flex flex-wrap gap-2">
            {d.skills.map((skill) => (
              <li
                key={skill}
                className="border border-line bg-ink-2/70 px-3 py-1.5 font-mono text-[12px] text-fg transition-colors hover:border-momo hover:text-momo"
              >
                {skill}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
