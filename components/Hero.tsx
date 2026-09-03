"use client";

import Image from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";

type HeroDict = Dictionary["hero"];

export default function Hero({ dict }: { dict: HeroDict }) {
  return (
    <section
      id="hero"
      className="relative pt-32 sm:pt-36 lg:pt-40 pb-20 px-[clamp(24px,6vw,80px)] max-w-[1440px] mx-auto overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* ── Left Content Block ── */}
        <div className="lg:col-span-7 z-10">
          {/* Large Impact Name Title */}
          <h1 className="font-sans text-[clamp(44px,6.8vw,92px)] leading-[0.92] tracking-[-0.035em] font-bold mb-6 text-white">
            Inefable
            <span className="block text-white/40 font-light mt-1 tracking-tight">
              KOUMBA
            </span>
          </h1>

          {/* Subtitle Role Accent */}
          <div className="flex items-center gap-3 mb-8">
            <span className="w-8 h-[1px] bg-white/20"></span>
            <h2 className="font-mono text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-white/70">
              {(dict as { role?: string }).role ??
                "SOFTWARE ENGINEER · DATA SCIENCE & NETWORKS"}
            </h2>
          </div>

          {/* Concise Impact Description */}
          <p className="font-sans text-[clamp(16px,1.6vw,20px)] leading-relaxed text-white/60 max-w-[560px] mb-10">
            {(dict as { tagline?: string }).tagline ??
              "I design, build and scale digital products that solve real problems and create measurable impact."}
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#work"
              className="group inline-flex items-center gap-3 font-mono text-xs font-semibold tracking-[0.16em] uppercase bg-[#F4F4F6] text-[#08090B] hover:bg-white hover:shadow-[0_0_30px_rgba(255,255,255,0.25)] px-7 py-4 rounded-xl transition-all duration-300"
            >
              <span>{dict.cta_work}</span>
              <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </a>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] uppercase text-white/75 hover:text-white border border-white/[0.12] hover:border-white/30 bg-white/[0.03] hover:bg-white/[0.06] px-6 py-4 rounded-xl transition-all duration-300"
            >
              <span>{dict.cta_contact ?? "Get in Touch"}</span>
            </a>
          </div>

          {/* Subtle Quick Metrics Strip */}
          <div className="grid grid-cols-3 gap-6 pt-12 mt-12 border-t border-white/[0.08] max-w-[500px]">
            <div>
              <p className="font-sans text-2xl font-bold text-white tracking-tight">
                4+
              </p>
              <p className="font-mono text-[11px] uppercase tracking-wider text-white/40 mt-1">
                Years Experience
              </p>
            </div>
            <div>
              <p className="font-sans text-2xl font-bold text-white tracking-tight">
                10+
              </p>
              <p className="font-mono text-[11px] uppercase tracking-wider text-white/40 mt-1">
                Shipped Systems
              </p>
            </div>
            <div>
              <p className="font-sans text-2xl font-bold text-white tracking-tight">
                Lead Dev
              </p>
              <p className="font-mono text-[11px] uppercase tracking-wider text-white/40 mt-1">
                @ FRANZER OÜ
              </p>
            </div>
          </div>
        </div>

        {/* ── Right Hero Visual Block (Framed Studio Spotlight + Portrait) ── */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end items-end">
          <div className="relative w-full max-w-[440px] h-[520px] sm:h-[580px] rounded-3xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] border border-white/[0.08] overflow-hidden flex items-end justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_25px_50px_-15px_rgba(0,0,0,0.9)]">
            {/* Subtle Diffuse Studio Spotlight */}
            <div
              className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-3xl opacity-35 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(255, 255, 255, 0.18) 0%, transparent 70%)",
              }}
            />

            {/* Portrait Image Container */}
            <div className="relative w-full h-[112%] -mb-1 flex items-end justify-center">
              <Image
                src="/assets/img/kims.webp"
                alt="Inefable Koumba — portrait"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 440px"
                className="object-contain object-bottom filter contrast-[1.03] brightness-[0.97]"
              />
            </div>

            {/* Seamless Bottom Gradient Fade Mask */}
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#08090B] via-[#08090B]/85 to-transparent pointer-events-none z-10" />

            {/* Minimal Coordinates Tag */}
            <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50 bg-[#08090B]/85 px-3 py-1.5 rounded-lg border border-white/[0.08] backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
              Brazzaville · 04°16&apos;S 15°17&apos;E
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
