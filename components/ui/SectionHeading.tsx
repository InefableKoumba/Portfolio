import Reveal from "./Reveal";

/**
 * "02 —— Les tickets" label + a huge display headline with one serif-italic accent word.
 * `tone="paper"` for headings set on thermal paper.
 */
export default function SectionHeading({
  n,
  label,
  titleA,
  titleEm,
  titleB,
  tone = "ink",
  as: Tag = "h2",
  className = "",
  aside,
}: {
  n: string;
  label: string;
  titleA?: string;
  titleEm?: string;
  titleB?: string;
  tone?: "ink" | "paper";
  as?: "h1" | "h2";
  className?: string;
  aside?: React.ReactNode;
}) {
  const ink = tone === "paper";
  return (
    <div className={className}>
      <Reveal variant="slide" className={`flex items-center gap-3 t-label ${ink ? "text-print-soft" : "text-muted"}`}>
        <span className={ink ? "text-thermal" : "text-momo"}>{n}</span>
        <span aria-hidden="true" className={`h-px w-10 ${ink ? "bg-print/40" : "bg-line-strong"}`} />
        <span>{label}</span>
      </Reveal>
      {(titleA || titleEm) && (
        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <Tag className={`t-display text-[clamp(52px,9.5vw,148px)] ${ink ? "text-print" : "text-fg"}`}>
            <span className="block overflow-hidden -mt-[0.16em] pt-[0.16em] pb-[0.06em]">
              <Reveal variant="rise" as="span" className="block">
                {titleA}{" "}
                {titleEm && (
                  <span className={`t-em text-[1.02em] ${ink ? "text-thermal" : "text-momo"}`}>{titleEm}</span>
                )}
                {titleB && <> {titleB}</>}
              </Reveal>
            </span>
          </Tag>
          {aside}
        </div>
      )}
    </div>
  );
}
