"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function TrustMarquee() {
  const { t } = useStore();

  const Track = () => (
    <div className="flex shrink-0 items-center gap-6 sm:gap-8 pe-6 sm:pe-8">
      {t.marquee.map((text, idx) => (
        <div key={idx} className="flex items-center gap-6 sm:gap-8 whitespace-nowrap">
          <div className="inline-flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#F5C438] shrink-0" />
            <span className="text-xs sm:text-sm font-bold tracking-wide text-white/95">
              {text}
            </span>
          </div>
          <span className="h-1 w-1 rotate-45 bg-[#F5C438]/70" />
        </div>
      ))}
    </div>
  );

  return (
    <div
      dir="ltr"
      className="relative w-full overflow-hidden bg-gradient-to-r from-[#050E26] via-[#0C235B] to-[#050E26] py-3 text-white border-y border-[#F5C438]/25"
    >
      {/* Smooth edge fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-16 bg-gradient-to-r from-[#050E26] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-16 bg-gradient-to-l from-[#050E26] to-transparent" />

      <div className="flex w-max animate-marquee">
        <Track />
        <Track />
        <Track />
      </div>
    </div>
  );
}
