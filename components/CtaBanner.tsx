"use client";

import type { Dictionary } from "@/app/[lang]/dictionaries";
import { FaLinkedin, FaGithub, FaFacebook, FaXTwitter } from "react-icons/fa6";
import { Mail, Phone, MapPin, Globe } from "lucide-react";

type CtaDict = Dictionary["cta"];
type ContactDict = Dictionary["contact"];

export default function CtaBanner({
  dict,
  contactDict,
}: {
  dict: CtaDict;
  contactDict: ContactDict;
}) {
  return (
    <section
      id="contact"
      className="bg-[#08090B] py-28 px-[clamp(24px,6vw,80px)]"
    >
      <div className="scroll-reveal brand-card max-w-[1240px] mx-auto py-16 px-8 md:px-14 text-center relative overflow-hidden">
        {/* Subtle Ambient Radial Highlight */}
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.06) 0%, transparent 70%)",
          }}
        />

        {/* Section Label */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <span className="w-4 h-[1px] bg-white/40 inline-block"></span>
          <span className="font-mono text-[10px] font-semibold tracking-[0.24em] uppercase text-white/40">
            04 / {dict.label}
          </span>
          <span className="w-4 h-[1px] bg-white/40 inline-block"></span>
        </div>

        {/* Headline */}
        <h2 className="font-sans text-[clamp(32px,5vw,56px)] leading-tight font-bold tracking-tight text-white mb-6 max-w-[900px] mx-auto">
          {dict.headline_1}{" "}
          <span className="text-white/45 font-normal italic">
            {dict.headline_italic}
          </span>{" "}
          {dict.headline_2}
        </h2>

        {/* Body Text */}
        <p className="font-sans text-lg leading-relaxed text-white/60 max-w-[640px] mx-auto mb-12">
          {dict.body}
        </p>

        {/* Direct Email Callout */}
        <div className="mb-14">
          <a
            href="mailto:hello@inefable.dev"
            className="group font-sans text-[clamp(24px,4.5vw,46px)] font-bold tracking-tight text-white no-underline transition-all duration-300 inline-flex items-center gap-3 hover:text-white/80"
          >
            <span>hello@inefable.dev</span>
            <span className="material-symbols-outlined text-[26px] text-white/40 group-hover:text-white group-hover:translate-x-1 group-hover:-translate-y-1 transition-all">
              arrow_outward
            </span>
          </a>
        </div>

        {/* Embedded Contact & Social Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-10 border-t border-white/[0.08] max-w-[1000px] mx-auto text-left">
          {/* Email */}
          <div className="bg-white/[0.02] p-5 rounded-xl border border-white/[0.06]">
            <div className="flex items-center gap-2 text-white/50 mb-2">
              <Mail className="w-3.5 h-3.5" />
              <span className="font-mono text-[11px] font-semibold tracking-wider uppercase text-white/40">
                {contactDict.direct_label}
              </span>
            </div>
            <a
              href="mailto:hello@inefable.dev"
              className="font-sans text-sm font-medium text-white hover:text-white/80 transition-colors break-all"
            >
              hello@inefable.dev
            </a>
          </div>

          {/* Phone */}
          <div className="bg-white/[0.02] p-5 rounded-xl border border-white/[0.06]">
            <div className="flex items-center gap-2 text-white/50 mb-2">
              <Phone className="w-3.5 h-3.5" />
              <span className="font-mono text-[11px] font-semibold tracking-wider uppercase text-white/40">
                {contactDict.phone_label}
              </span>
            </div>
            <a
              href="tel:+242068801986"
              className="font-sans text-sm font-medium text-white hover:text-white/80 transition-colors"
            >
              +242 06 880 19 86
            </a>
          </div>

          {/* Location */}
          <div className="bg-white/[0.02] p-5 rounded-xl border border-white/[0.06]">
            <div className="flex items-center gap-2 text-white/50 mb-2">
              <MapPin className="w-3.5 h-3.5" />
              <span className="font-mono text-[11px] font-semibold tracking-wider uppercase text-white/40">
                {contactDict.location_label}
              </span>
            </div>
            <p className="font-sans text-xs font-medium text-white leading-tight m-0">
              {contactDict.location_city}, {contactDict.location_country}
              <span className="block text-white/50 mt-1 font-mono text-[10px] tracking-wider uppercase">
                {contactDict.location_remote}
              </span>
            </p>
          </div>

          {/* Social Profiles */}
          <div className="bg-white/[0.02] p-5 rounded-xl border border-white/[0.06]">
            <div className="flex items-center gap-2 text-white/50 mb-2">
              <Globe className="w-3.5 h-3.5" />
              <span className="font-mono text-[11px] font-semibold tracking-wider uppercase text-white/40">
                {contactDict.social_label}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <a
                href="https://www.linkedin.com/in/inefablekoumba"
                target="_blank"
                rel="noopener"
                aria-label="LinkedIn Profile"
                className="w-8 h-8 rounded-lg border border-white/[0.08] bg-white/[0.03] flex items-center justify-center text-white/70 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all"
                title="LinkedIn"
              >
                <FaLinkedin className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://github.com/InefableKoumba"
                target="_blank"
                rel="noopener"
                aria-label="GitHub Profile"
                className="w-8 h-8 rounded-lg border border-white/[0.08] bg-white/[0.03] flex items-center justify-center text-white/70 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all"
                title="GitHub"
              >
                <FaGithub className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://facebook.com/inefablekoumba"
                target="_blank"
                rel="noopener"
                aria-label="Facebook Profile"
                className="w-8 h-8 rounded-lg border border-white/[0.08] bg-white/[0.03] flex items-center justify-center text-white/70 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all"
                title="Facebook"
              >
                <FaFacebook className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://x.com/inefable027"
                target="_blank"
                rel="noopener"
                aria-label="Twitter / X Profile"
                className="w-8 h-8 rounded-lg border border-white/[0.08] bg-white/[0.03] flex items-center justify-center text-white/70 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all"
                title="Twitter / X"
              >
                <FaXTwitter className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
