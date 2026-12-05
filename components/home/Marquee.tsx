"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { getVelocity } from "@/lib/scroll-store";

/** Ticker tape that runs faster the faster you scroll, and reverses when you scroll up. */
export default function Marquee({ items, className = "" }: { items: string[]; className?: string }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0;
    let dir = 1;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const tick = (_t: number, dt: number) => {
      if (!visible) return;
      const v = getVelocity();
      if (Math.abs(v) > 0.5) dir = v > 0 ? 1 : -1;
      const speed = (0.06 + Math.min(Math.abs(v), 60) * 0.045) * dt;
      x -= speed * dir;
      const half = el.scrollWidth / 2;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      el.style.transform = `translate3d(${x}px,0,0) skewX(${Math.max(-8, Math.min(8, -v * 0.25))}deg)`;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
    };
  }, []);

  const run = [...items, ...items];
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden="true">
      <div ref={track} className="marquee-track">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {run.map((it, i) => (
              <span key={`${copy}-${i}`} className="flex items-center">
                <span className="t-display whitespace-nowrap px-6 text-[clamp(40px,6vw,88px)]">{it}</span>
                <span className="text-[clamp(20px,2.4vw,32px)] text-thermal">✱</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
