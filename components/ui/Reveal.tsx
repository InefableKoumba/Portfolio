"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type RevealVariant = "print" | "drop" | "stamp" | "rise" | "slide";

const FROM: Record<RevealVariant, gsap.TweenVars> = {
  // thermal print: revealed top-down in hard steps, like a print head advancing
  print: { clipPath: "inset(0% 0% 100% 0%)", ease: "steps(10)", duration: 0.7 },
  // paper dropping onto a counter: falls, overshoots, settles
  drop: { y: -70, rotate: -4, opacity: 0, ease: "elastic.out(1, 0.55)", duration: 1.3 },
  // rubber stamp: comes down big and slams
  stamp: { scale: 1.9, rotate: -14, opacity: 0, ease: "back.out(2.4)", duration: 0.45 },
  // a line of ink settling
  rise: { yPercent: 105, ease: "power4.out", duration: 1 },
  // feeding through a slot sideways
  slide: { xPercent: -8, opacity: 0, ease: "power3.out", duration: 0.9 },
};

/**
 * Scroll-triggered reveal. With `stagger`, animates direct children one after another.
 * Plays once; elements are left visible if JS or motion is off.
 */
export default function Reveal({
  children,
  as: Tag = "div",
  variant = "print",
  stagger,
  delay = 0,
  start = "top 85%",
  className,
  ...rest
}: {
  children: ReactNode;
  as?: ElementType;
  variant?: RevealVariant;
  stagger?: number;
  delay?: number;
  start?: string;
  className?: string;
} & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = stagger ? Array.from(el.children) : [el];
    const ctx = gsap.context(() => {
      gsap.from(targets, {
        ...FROM[variant],
        delay,
        stagger,
        scrollTrigger: { trigger: el, start, once: true },
        clearProps: variant === "print" ? "clipPath" : "transform,opacity",
      });
    }, el);
    return () => ctx.revert();
  }, [variant, stagger, delay, start]);

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}
