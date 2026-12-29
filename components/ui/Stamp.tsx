/** Tilted ink stamp for a recorded fact (a certification held, a page not found). Never decoration. */
export default function Stamp({
  label,
  detail,
  tone = "green",
  className = "",
}: {
  label: string;
  detail?: string;
  tone?: "green" | "red";
  className?: string;
}) {
  return (
    <span className={`stamp ${className}`} data-tone={tone}>
      <span className="block">{label}</span>
      {detail && <span className="mt-0.5 block font-sans text-[14px] leading-tight font-bold tabular-nums">{detail}</span>}
    </span>
  );
}
