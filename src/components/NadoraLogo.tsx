"use client";

import React from "react";
import Image from "next/image";

interface NadoraLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "lg";
  showSlogan?: boolean;
  slogan?: string;
}

export default function NadoraLogo({
  variant = "light",
  size = "sm",
  showSlogan = false,
  slogan = "نظافة الجيل القادم، اليوم",
}: NadoraLogoProps) {
  const isLg = size === "lg";
  const subColor = variant === "light" ? "rgba(255,255,255,0.72)" : "#55637A";

  return (
    <div dir="ltr" className="inline-flex flex-col items-center select-none">
      <div
        className={`relative ${
          isLg ? "h-28 w-72 sm:h-32 sm:w-80" : "h-10 w-28 sm:h-11 sm:w-32"
        }`}
      >
        <Image
          src="/images/logo-clean.png"
          alt="NadoRa"
          fill
          priority
          className={`object-contain ${
            variant === "dark" ? "brightness-0 saturate-100" : ""
          }`}
        />
      </div>
      {showSlogan && (
        <span
          dir="rtl"
          className="text-[11px] font-semibold tracking-wide mt-1"
          style={{ color: subColor }}
        >
          {slogan}
        </span>
      )}
    </div>
  );
}
