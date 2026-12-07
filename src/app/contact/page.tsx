"use client";

import React from "react";
import { Mail } from "lucide-react";
import {
  WhatsAppIcon,
  FacebookIcon,
  TikTokIcon,
} from "@/components/SocialIcons";
import { useStore } from "@/context/StoreContext";
import { SITE_DEFAULTS } from "@/lib/products";

export default function ContactPage() {
  const { lang } = useStore();

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="text-center mb-12">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C235B]">
          {lang === "ar" ? "تواصل مع نادورا" : "Contact NadoRa"}
        </h1>
        <p className="mt-2 text-sm text-[#55637A]">
          {lang === "ar"
            ? "فريق خدمة العملاء جاهز للرد على استفساراتكم وطلباتكم يومياً."
            : "Our customer support team is ready to assist you with orders and inquiries."}
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <a
          href={`https://wa.me/${SITE_DEFAULTS.whatsappNumber}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-3xl border border-[#E5EAF2] bg-white p-7 hover:border-[#1F9D45] transition space-y-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1F9D45]/12 text-[#1F9D45]">
            <WhatsAppIcon className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-extrabold text-[#0C235B]">
            {lang === "ar" ? "واتساب للطلبات والدعم" : "WhatsApp Orders & Support"}
          </h2>
          <p className="text-sm text-[#55637A]">
            {lang === "ar"
              ? "تواصل مباشر وسريع لتأكيد الطلبات ومتابعة الشحن."
              : "Direct fast messaging for order confirmations and delivery updates."}
          </p>
        </a>

        <a
          href={`mailto:${SITE_DEFAULTS.email}`}
          className="rounded-3xl border border-[#E5EAF2] bg-white p-7 hover:border-[#0C235B] transition space-y-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0C235B]/8 text-[#0C235B]">
            <Mail className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-extrabold text-[#0C235B]">
            {lang === "ar" ? "البريد الإلكتروني الرسمي" : "Official Email"}
          </h2>
          <p className="font-latin text-sm font-semibold text-[#55637A]">
            {SITE_DEFAULTS.email}
          </p>
        </a>

        <a
          href={SITE_DEFAULTS.facebookUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-3xl border border-[#E5EAF2] bg-white p-7 hover:border-[#0C235B] transition space-y-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0C235B]/8 text-[#0C235B]">
            <FacebookIcon className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-extrabold text-[#0C235B]">
            {lang === "ar" ? "فيسبوك — Nadora Page" : "Facebook — Nadora Page"}
          </h2>
          <p className="text-sm text-[#55637A]">
            {lang === "ar"
              ? "تابع أحدث العروض والنصائح على صفحتنا الرسمية."
              : "Follow our latest offers and tips on Facebook."}
          </p>
        </a>

        <a
          href={SITE_DEFAULTS.tiktokUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-3xl border border-[#E5EAF2] bg-white p-7 hover:border-[#0C235B] transition space-y-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5C438]/20 text-[#050E26]">
            <TikTokIcon className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-extrabold text-[#0C235B]">
            {lang === "ar" ? "تيك توك — @nadora_egypt" : "TikTok — @nadora_egypt"}
          </h2>
          <p className="text-sm text-[#55637A]">
            {lang === "ar"
              ? "فيديوهات عملية وتجارب حقيقية لمنتجات نادورا."
              : "Watch real dishwashing demos and tips on TikTok."}
          </p>
        </a>
      </div>
    </div>
  );
}
