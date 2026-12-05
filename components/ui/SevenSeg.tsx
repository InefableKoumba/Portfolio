// Seven-segment digit, drawn in SVG. Unlit segments stay faintly visible, like a real LED window.

const SEGMENTS: Record<string, string> = {
  a: "12,4 48,4 42,12 18,12",
  b: "50,6 50,46 44,42 44,14",
  c: "50,54 50,94 44,86 44,58",
  d: "12,96 48,96 42,88 18,88",
  e: "10,54 10,94 16,86 16,58",
  f: "10,6 10,46 16,42 16,14",
  g: "14,50 20,45 40,45 46,50 40,55 20,55",
};

const ON: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abdeg",
  "3": "abcdg",
  "4": "bcfg",
  "5": "acdfg",
  "6": "acdefg",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
  "-": "g",
  " ": "",
};

export default function SevenSeg({ char, className = "" }: { char: string; className?: string }) {
  const lit = ON[char] ?? "";
  return (
    <svg viewBox="0 0 60 100" className={className} aria-hidden="true">
      <g transform="skewX(-6) translate(6 0)">
        {Object.entries(SEGMENTS).map(([k, pts]) => (
          <polygon key={k} points={pts} fill="currentColor" opacity={lit.includes(k) ? 1 : 0.08} />
        ))}
      </g>
    </svg>
  );
}
