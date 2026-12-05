"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";

export const BOOT_KEY = "ik-terminal-booted";

declare global {
  interface Window {
    __ikBooted?: boolean;
  }
}

function markBooted() {
  window.__ikBooted = true;
  window.dispatchEvent(new Event("ik:booted"));
}

/**
 * Branded boot sequence: a thermal strip feeds out of a slot, prints the name, gets an
 * "approved" stamp, then the whole screen tears away. Plays once per visit (sessionStorage).
 * An inline script in the root layout hides it before paint on repeat views.
 */
export default function Loader({
  name,
  booting,
  approved,
}: {
  name: string;
  booting: string;
  approved: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Repeat view: CSS usually hides it already (inline script in the root layout), but pages
    // rendered on the client (e.g. the 404 error shell) never ran that script, so check here too.
    let seen = document.documentElement.dataset.booted === "1";
    try {
      seen ||= sessionStorage.getItem(BOOT_KEY) === "1";
    } catch {}
    if (seen) {
      document.documentElement.dataset.booted = "1";
      el.style.display = "none";
      markBooted();
      return;
    }
    try {
      sessionStorage.setItem(BOOT_KEY, "1");
    } catch {}

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const q = gsap.utils.selector(el);
    document.documentElement.style.overflow = "hidden";

    const finish = () => {
      document.documentElement.style.overflow = "";
      document.documentElement.dataset.booted = "1";
      setGone(true);
    };

    if (reduce) {
      const t = gsap.to(el, { autoAlpha: 0, duration: 0.4, delay: 0.5, onStart: markBooted, onComplete: finish });
      return () => {
        t.kill();
        document.documentElement.style.overflow = "";
      };
    }

    const tl = gsap.timeline({ onComplete: finish });
    tl.set(q("[data-strip]"), { yPercent: -100 })
      .to(q("[data-led]"), { opacity: 1, duration: 0.05, repeat: 5, yoyo: true }, 0)
      .to(q("[data-strip]"), { yPercent: 0, duration: 0.9, ease: "steps(14)" }, 0.1)
      .from(q("[data-line]"), { clipPath: "inset(0 100% 0 0)", duration: 0.35, stagger: 0.14, ease: "steps(8)" }, 0.35)
      .fromTo(
        q("[data-stamp]"),
        { scale: 2.4, opacity: 0, rotate: -22 },
        { scale: 1, opacity: 1, rotate: -9, duration: 0.32, ease: "back.out(2.2)" },
        1.15
      )
      .to(q("[data-led]"), { backgroundColor: "var(--color-ok)", opacity: 1, duration: 0.01 }, 1.15)
      .add(markBooted, 1.55)
      .to(el, { yPercent: -105, duration: 0.6, ease: "power3.in" }, 1.6);

    return () => {
      tl.kill();
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="boot-loader fixed inset-0 z-[90] flex items-start justify-center bg-ink tear-b pt-[22vh]"
      style={{ ["--tooth" as string]: "22px" }}
      aria-hidden="true"
    >
      <div className="dot-matrix absolute inset-0 opacity-60" />
      <div className="relative flex flex-col items-center">
        {/* the printer slot */}
        <div className="relative z-10 h-5 w-[300px] rounded-[3px] bg-ink-3 shadow-[0_8px_24px_rgb(0_0_0/0.6)] ring-1 ring-line-strong">
          <div className="absolute inset-x-4 bottom-1 h-[3px] rounded bg-black" />
          <span data-led className="absolute right-3 top-1.5 h-1.5 w-1.5 rounded-full bg-thermal opacity-30" />
        </div>
        <div className="-mt-1 w-[260px] overflow-hidden">
          <div data-strip className="paper tear-b px-6 pt-6 pb-8 text-center">
            <Image
              src="/brand/portrait-circle.webp"
              alt=""
              width={64}
              height={64}
              priority
              className="mx-auto h-16 w-16 rounded-full grayscale contrast-125"
            />
            <p data-line className="t-display mt-4 text-[34px] text-print">
              {name}
            </p>
            <p data-line className="t-label mt-3 text-print-soft">
              {booting} …
            </p>
            <div data-line className="perf mt-4 text-print-soft" />
            <div className="relative mt-5 h-10">
              <span
                data-stamp
                className="t-label absolute left-1/2 top-0 -translate-x-1/2 rounded-[4px] border-2 border-ok px-3 py-1.5 text-[13px] text-ok opacity-0"
              >
                ✓ {approved}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
