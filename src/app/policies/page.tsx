"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import { SITE_DEFAULTS } from "@/lib/products";

export default function PoliciesPage() {
  const { lang } = useStore();

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 space-y-10">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C235B]">
          {lang === "ar" ? "السياسات والشروط" : "Policies & Terms"}
        </h1>
        <p className="mt-2 text-xs font-semibold text-[#55637A]">
          {lang === "ar"
            ? `${SITE_DEFAULTS.companyNameAr} • سجل تجاري: ${SITE_DEFAULTS.commercialReg} • تسجيل ضريبي: ${SITE_DEFAULTS.taxId} • ${SITE_DEFAULTS.companyAddressAr}`
            : `${SITE_DEFAULTS.companyNameEn} • CR: ${SITE_DEFAULTS.commercialReg} • Tax ID: ${SITE_DEFAULTS.taxId} • ${SITE_DEFAULTS.companyAddressEn}`}
        </p>
      </div>

      <section
        id="privacy"
        className="rounded-3xl border border-[#E5EAF2] bg-white p-7 space-y-3"
      >
        <h2 className="text-xl font-extrabold text-[#0C235B]">
          {lang === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}
        </h2>
        <p className="text-sm leading-relaxed text-[#55637A]">
          {lang === "ar"
            ? "تحترم شركة نادوفا للتجارة والصناعة (نادورا) خصوصية بيانات عملائها. تُستخدم بيانات الاسم ورقم الهاتف والعنوان حصراً لإتمام طلباتكم وتوصيلها عبر شركة بوسطة والتواصل لتأكيد الطلب، ولا تتم مشاركتها مع أي أطراف تسويقية."
            : "NADOVA Trading & Industry (NadoRa) respects your privacy. Your name, phone number, and address are used strictly to process and deliver your orders via Bosta and send order confirmations."}
        </p>
      </section>

      <section
        id="returns"
        className="rounded-3xl border border-[#E5EAF2] bg-white p-7 space-y-3"
      >
        <h2 className="text-xl font-extrabold text-[#0C235B]">
          {lang === "ar" ? "سياسة الاسترجاع والاستبدال" : "Returns & Exchanges"}
        </h2>
        <p className="text-sm leading-relaxed text-[#55637A]">
          {lang === "ar"
            ? "يمكنكم استبدال أو استرجاع المنتج خلال 14 يوماً من تاريخ الاستلام بشرط أن يكون بحالته الأصلية وغير مفتوح أو مستخدم، مع تحمل تكلفة الشحن ما لم يكن هناك عيب تصنيع أو تلف أثناء النقل."
            : "Products may be returned or exchanged within 14 days of delivery provided they are unopened and in original condition. Shipping fees apply unless the item arrived damaged or defective."}
        </p>
      </section>

      <section
        id="terms"
        className="rounded-3xl border border-[#E5EAF2] bg-white p-7 space-y-3"
      >
        <h2 className="text-xl font-extrabold text-[#0C235B]">
          {lang === "ar" ? "شروط الاستخدام" : "Terms of Use"}
        </h2>
        <p className="text-sm leading-relaxed text-[#55637A]">
          {lang === "ar"
            ? "الأسعار المعروضة بالجنيه المصري وتُضاف إليها تكلفة شحن بوسطة الثابتة عند إتمام الطلب. يحتفظ المتجر بحق مراجعة وتأكيد الطلبات قبل الشحن."
            : "All prices are listed in EGP with a flat Bosta shipping fee added at checkout. NadoRa reserves the right to verify order details prior to dispatch."}
        </p>
      </section>
    </div>
  );
}
