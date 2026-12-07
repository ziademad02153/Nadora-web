"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Droplets, Shield, CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import Product3DStage from "./Product3DStage";

export default function FormulaShowcase() {
  const { lang, t } = useStore();
  const [step, setStep] = useState<1 | 2>(1);

  const steps = [
    {
      id: 1 as const,
      icon: Droplets,
      title: t.formula.step1Title,
      desc: t.formula.step1Desc,
      image: "/images/gel-citrus.jpg",
      badge: lang === "ar" ? "الجرعة: 15–25 مل" : "Dosage: 15–25 ml",
      points:
        lang === "ar"
          ? [
              "يغني تماماً عن المسحوق وزيت التلميع",
              "يذيب أصعب الدهون من أول دورة",
              "آمن على الزجاج والستانلس ستيل",
            ]
          : [
              "Replaces both powder & rinse aid",
              "Cuts stubborn grease in one cycle",
              "Safe for delicate glass & stainless steel",
            ],
    },
    {
      id: 2 as const,
      icon: Shield,
      title: t.formula.step2Title,
      desc: t.formula.step2Desc,
      image: "/images/salt-classic.jpg",
      badge:
        lang === "ar"
          ? "يوضع في خزان الملح مع ماء"
          : "Add to Salt Tank with Water",
      points:
        lang === "ar"
          ? [
              "يمنع التجيير وبقع المياه البيضاء",
              "سنسور الغسالة يقرأ محلول الملح بدقة",
              "يطيل العمر الافتراضي لسخان الغسالة",
            ]
          : [
              "Prevents cloudy glassware & white spots",
              "Engineered for accurate brine-sensor reading",
              "Extends internal heater & pipe lifespan",
            ],
    },
  ];

  const active = steps.find((s) => s.id === step) || steps[0];

  return (
    <section id="formula" className="py-12 sm:py-20 lg:py-24 bg-white border-y border-[#E5EAF2]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1FA44B]">
            <span className="h-0.5 w-5 rounded-full bg-[#1FA44B]" />
            <span>{t.formula.eyebrow}</span>
          </div>
          <h2 className="mt-3 text-3xl sm:text-4xl font-black text-[#050E26]">
            {t.formula.title}
          </h2>
          <p className="mt-3 text-base text-[#55637A] leading-relaxed">
            {t.formula.subtitle}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-center">
          {/* Step Selector Cards */}
          <div className="lg:col-span-6 space-y-4">
            {steps.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === step;
              return (
                <button
                  key={item.id}
                  onClick={() => setStep(item.id)}
                  className={`w-full text-start rounded-2xl sm:rounded-3xl border p-4 sm:p-6 transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#050E26] bg-[#050E26] text-white shadow-xl shadow-[#050E26]/20"
                      : "border-[#E5EAF2] bg-[#F8FAFD] text-[#050E26] hover:border-[#050E26]/30"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                        isSelected
                          ? "bg-[#F5C438] text-[#050E26]"
                          : "bg-white text-[#050E26] border border-[#E5EAF2]"
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-extrabold">{item.title}</h3>
                      <p
                        className={`text-sm leading-relaxed ${
                          isSelected ? "text-white/80" : "text-[#55637A]"
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive 3D Detail Stage */}
          <div className="lg:col-span-6">
            <div className="rounded-[2rem] border border-[#E5EAF2] bg-gradient-to-b from-[#FAFBFD] to-[#EEF3FA] p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="grid sm:grid-cols-2 gap-6 items-center"
                >
                  <div className="h-64 w-full rounded-2xl overflow-hidden bg-white">
                    <Product3DStage
                      src={active.image}
                      alt={active.title}
                      className="h-64"
                    />
                  </div>
                  <div className="space-y-4">
                    <span className="inline-block rounded-full bg-[#1FA44B]/12 px-3 py-1 text-xs font-extrabold text-[#1FA44B]">
                      {active.badge}
                    </span>
                    <ul className="space-y-3">
                      {active.points.map((pt, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-sm font-semibold text-[#050E26]"
                        >
                          <CheckCircle2 className="h-4 w-4 text-[#1FA44B] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
