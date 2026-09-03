export default function GrainyGradients() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[-1] overflow-hidden select-none"
    >
      {/* SVG Noise / Film Grain Filter Definition */}
      <svg className="hidden">
        <filter id="grainy-noise" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="4"
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.12 0"
          />
        </filter>
      </svg>

      {/* Top Center Subtle Silver Luminescent Spotlight */}
      <div
        className="absolute -top-[20%] left-1/2 -translate-x-1/2 w-[90vw] h-[60vw] max-w-[1200px] max-h-[800px] rounded-full blur-[140px] opacity-60 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 30%, rgba(255, 255, 255, 0.07) 0%, rgba(160, 170, 190, 0.02) 45%, rgba(8, 9, 11, 0) 75%)",
        }}
      />

      {/* Subtle Side Ambient Vignette for Architectural Depth */}
      <div
        className="absolute top-[45%] -right-[15%] w-[55vw] h-[55vw] max-w-[700px] max-h-[700px] rounded-full blur-[160px] opacity-40 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 255, 255, 0.03) 0%, rgba(8, 9, 11, 0) 70%)",
        }}
      />

      {/* Fullscreen Grain Overlay */}
      <div
        className="absolute inset-0 opacity-[0.28] mix-blend-overlay pointer-events-none"
        style={{
          filter: "url(#grainy-noise)",
        }}
      />
    </div>
  );
}
