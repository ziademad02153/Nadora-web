"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import NadoraLogo from "@/components/NadoraLogo";

export default function AboutPage() {
  const { lang } = useStore();

  const values = [
    {
      num: "01",
      title: lang === "ar" ? "نظافة الجيل القادم" : "Next-Gen Formula",
      desc:
        lang === "ar"
          ? "تركيبة متطورة تجمع بين التنظيف العميق والتلميع في عبوة واحدة دون بقايا."
          : "Advanced 2-in-1 formula uniting deep grease removal and streak-free shine.",
    },
    {
      num: "02",
      title: lang === "ar" ? "حماية الغسالة أولاً" : "Machine Protection",
      desc:
        lang === "ar"
          ? "ملح نقي 100% يمنع التجيير ويحافظ على الغسالة والأطباق من التجيير بأطول عمر."
          : "100% pure salt crystals protecting internal heaters, pipes, and brine sensors.",
    },
    {
      num: "03",
      title: lang === "ar" ? "صناعة مصرية بجودة عالمية" : "Crafted in Egypt",
      desc:
        lang === "ar"
          ? "إنتاج شركة نادوفا للتجارة والصناعة وفق أعلى معايير الجودة والفعالية."
          : "Produced by NADOVA Trading & Industry to strict quality and safety standards.",
    },
    {
      num: "04",
      title: lang === "ar" ? "توفير حقيقي للأسرة" : "Real Household Value",
      desc:
        lang === "ar"
          ? "أكثر من 40 غسلة في العبوة الواحدة مع باقات توفير تغنيك عن الملمع الإضافي."
          : "40+ washes per bottle with value bundles that eliminate separate rinse aid costs.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 space-y-16">
      <div className="grid gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 space-y-5">
          <span className="inline-block rounded-full bg-[#1FA44B]/12 px-4 py-1 text-xs font-extrabold text-[#1FA44B]">
            {lang === "ar"
              ? "نادوفا للتجارة والصناعة"
              : "NADOVA TRADING & INDUSTRY"}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-[#050E26] leading-tight">
            {lang === "ar"
              ? "نادورا: نظافة الجيل القادم، اليوم."
              : "NadoRa: Next-Generation Clean, Today."}
          </h1>
          <p className="text-base leading-relaxed text-[#55637A]">
            {lang === "ar"
              ? "نادوفا للتجارة والصناعة شركة مصرية طموحة تأسست 2025 ، نقدم منتجات مبتكرة في مجال المنظفات وخاصة غسالة الأطباق، نلتزم بتقديم منتجات عالية الجودة تجمع بين الأداء الفعال والأمان للأسرة، لنمنح عملاءنا تجربة سعيدة وحياة أسهل كل يوم"
              : "NadoRa was created by NADOVA Trading & Industry to deliver dishwasher care engineered specifically for Egyptian water conditions—combining international cleaning performance with everyday value."}
          </p>
          <Link
            href="/#products"
            className="inline-block rounded-2xl bg-[#050E26] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#1FA44B] transition"
          >
            {lang === "ar" ? "استكشف المنتجات" : "Explore Collection"}
          </Link>
        </div>

        <div className="lg:col-span-5">
          <div className="relative flex h-72 sm:h-80 w-full flex-col items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#050E26] via-[#0B1F52] to-[#071538] p-10 studio-shadow">
            <div className="pointer-events-none absolute -top-16 -end-16 h-48 w-48 rounded-full bg-[#1FA44B]/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -start-16 h-48 w-48 rounded-full bg-[#F5C438]/15 blur-3xl" />
            <div className="relative z-10 pt-4">
              <NadoraLogo variant="light" size="lg" />
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Numbered Pillars (No generic icon boxes) */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {values.map((v) => (
          <div
            key={v.num}
            className="rounded-3xl border border-[#050E26]/8 bg-white p-6 space-y-4 luxury-card-shadow"
          >
            <div className="flex items-center justify-between border-b border-[#E5EAF2] pb-3">
              <span className="font-latin text-2xl font-black text-[#050E26]/20">
                {v.num}
              </span>
              <span className="h-1.5 w-8 rounded-full bg-[#1FA44B]" />
            </div>
            <h2 className="text-base font-extrabold text-[#050E26]">
              {v.title}
            </h2>
            <p className="text-xs leading-relaxed text-[#55637A]">{v.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
