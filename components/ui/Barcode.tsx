import { barcode } from "@/lib/terminal";

/** Decorative barcode derived from a string. Purely visual: hidden from assistive tech. */
export default function Barcode({
  value,
  height = 40,
  unit = 2,
  className = "",
  showValue = true,
}: {
  value: string;
  height?: number;
  unit?: number;
  className?: string;
  showValue?: boolean;
}) {
  const bars = barcode(value);
  const total = bars.reduce((a, b) => a + b, 0) * unit;
  const xs = bars.reduce<number[]>((acc, _w, i) => [...acc, i === 0 ? 0 : acc[i - 1] + bars[i - 1] * unit], []);
  return (
    <div className={`inline-flex flex-col items-start ${className}`} aria-hidden="true">
      <svg width={total} height={height} viewBox={`0 0 ${total} ${height}`} className="block">
        {bars.map((w, i) =>
          i % 2 === 0 ? <rect key={i} x={xs[i]} y={0} width={w * unit} height={height} fill="currentColor" /> : null
        )}
      </svg>
      {showValue && (
        <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.42em] opacity-70">{value}</span>
      )}
    </div>
  );
}
