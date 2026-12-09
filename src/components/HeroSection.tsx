"use client";

import React from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function HeroSection() {
  const { lang, t, products, addToCart } = useStore();
  const isRtl = lang === "ar";

  const featuredBundle =
    products.find((p) => p.id === "nadora-bundle-lemon") || products[0];

  return (
    <section className="relative w-full overflow-hidden bg-[#021233] text-white">
      {/* MOBILE (< md): Original water-splash background + crisp transparent HD bundle */}
      <div className="md:hidden relative pt-3 bg-[#021233]">
        <div className="relative w-full aspect-[9/16]">
          <Image
            src="/images/hero-banner.png"
            alt="NadoRa — نظافة الجيل القادم اليوم"
            fill
            priority
            className="object-cover object-top"
          />
          <div className="pointer-events-none absolute inset-x-0 top-[14%] bottom-[22%] flex items-center justify-center">
            <div className="relative h-full w-[72%]">
              <Image
                src="/images/hero-bundle-hd.png"
                alt="NadoRa Lemon Bundle"
                fill
                priority
                quality={100}
                className="object-contain drop-shadow-[0_18px_35px_rgba(0,0,0,0.45)]"
              />
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#021233] via-[#021233]/80 to-transparent" />
        </div>

        <div className="relative z-10 -mt-12 pb-6 px-4 flex flex-col gap-2">
          <a
            href="#products"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C438] py-3 text-xs font-extrabold text-[#050E26] shadow-lg shadow-[#F5C438]/20"
          >
            <span>{t.hero.ctaPrimary}</span>
            {isRtl ? (
              <ArrowLeft className="h-3.5 w-3.5" />
            ) : (
              <ArrowRight className="h-3.5 w-3.5" />
            )}
          </a>
          <button
            onClick={() => addToCart(featuredBundle, 1)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 py-3 text-xs font-bold text-white backdrop-blur-md"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#F5C438]" />
            <span>
              {lang === "ar"
                ? `اطلب مجموعة الليمون (${featuredBundle.price} ج.م)`
                : `Order Lemon Bundle (${featuredBundle.price} EGP)`}
            </span>
          </button>
        </div>
      </div>

      {/* DESKTOP / LAPTOP (>= md): Original 21:9 water-splash background + transparent HD bundle */}
      <div className="hidden md:block relative w-full aspect-[1788/768] min-h-[420px] max-h-[1000px] bg-[#021233]">
        <Image
          src="/images/hero-banner-wide.jpg"
          alt="NadoRa Background"
          fill
          priority
          quality={100}
          className="object-cover object-left-top contrast-[1.04] saturate-[1.06]"
        />

        <div
          dir="ltr"
          className="relative z-10 mx-auto grid h-full max-w-7xl grid-cols-12 items-center gap-8 px-8 lg:px-14"
        >
          <div className="col-span-5 flex h-full items-center justify-center py-4">
            <div className="relative h-[92%] w-full max-w-[390px] -translate-x-6">
              <Image
                src="/images/hero-bundle-hd.png"
                alt="NadoRa Lemon Bundle"
                fill
                priority
                quality={100}
                className="object-contain drop-shadow-[0_20px_45px_rgba(0,0,0,0.5)]"
              />
            </div>
          </div>

          <div
            dir={isRtl ? "rtl" : "ltr"}
            className="col-span-7 w-full max-w-lg space-y-5 text-start justify-self-end"
          >
            {/* #1 BRAND* + المصري رقم ١ */}
            <div className="inline-flex items-center gap-3.5">
              <div className="flex flex-col items-center leading-none">
                <span className="font-latin text-3xl lg:text-4xl font-black text-[#F5C438] tracking-tight">
                  #1
                </span>
                <span className="font-latin text-[11px] font-extrabold tracking-widest text-[#F5C438] mt-0.5">
                  BRAND*
                </span>
              </div>
              <span className="h-px w-12 bg-[#F5C438]/65" />
              <span className="text-base lg:text-lg font-bold text-white">
                {lang === "ar" ? "المصري رقم ١" : "Egypt's #1 Choice"}
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl lg:text-[3rem] font-black tracking-tight text-white leading-[1.2] drop-shadow-[0_2px_16px_rgba(0,0,0,0.35)]">
              {lang === "ar" ? "نظافة الجيل القادم" : "Next-Gen Clean"}
              <br />
              <span className="text-white font-bold text-2xl lg:text-[2.2rem]">
                {lang === "ar"
                  ? "مع مجموعة نادورا"
                  : "With NadoRa Bundle"}
              </span>
            </h1>

            {/* Glowing blue divider line */}
            <div className="h-[2px] w-44 bg-gradient-to-r from-transparent via-[#38BDF8] to-transparent" />

            {/* CTA Buttons directly under headline */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#products"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#F5C438] px-7 py-3.5 text-sm font-extrabold text-[#050E26] shadow-xl shadow-[#F5C438]/25 transition hover:bg-[#ffd55c] hover:-translate-y-0.5"
              >
                <span>{t.hero.ctaPrimary}</span>
                {isRtl ? (
                  <ArrowLeft className="h-4 w-4" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
              </a>
              <button
                onClick={() => addToCart(featuredBundle, 1)}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-[#021233]/75 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/15 cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4 text-[#F5C438]" />
                <span>
                  {lang === "ar"
                    ? `اطلب المجموعة (${featuredBundle.price} ج.م)`
                    : `Order Bundle (${featuredBundle.price} EGP)`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
