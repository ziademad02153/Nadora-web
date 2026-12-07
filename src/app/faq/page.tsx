"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function FaqPage() {
  const { lang } = useStore();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs =
    lang === "ar"
      ? [
          {
            q: "هل أحتاج لشراء زيت ملمع مع جل نادورا؟",
            a: "لا، جل نادورا هو منظف وملمع 2 في 1، يقوم بوظيفة المسحوق والزيت معاً ويكفي أكثر من 40 غسلة.",
          },
          {
            q: "لماذا يجب التأكد من وجود ماء في خزان الملح؟",
            a: "لأن سنسور غسالة الأطباق يقرأ محلول الملح (الملح المذاب في الماء) وليس الملح الجاف، ووجود الملح يضمن عمل الجل بأفضل كفاءة ويمنع التجيير.",
          },
          {
            q: "كم مدة التوصيل وما هي شركة الشحن؟",
            a: "يتم الشحن عبر شركة بوسطة لجميع محافظات مصر بتكلفة شحن ثابتة، وتصل الشحنة خلال 1 إلى 3 أيام عمل.",
          },
          {
            q: "هل يجب إنشاء حساب لإتمام الطلب؟",
            a: "لا، يمكنك الشراء كزائر بسهولة وبحد أدنى وحدة واحدة من أي منتج، والدفع كاش عند الاستلام.",
          },
        ]
      : [
          {
            q: "Do I need a separate rinse aid with NadoRa Gel?",
            a: "No! NadoRa Gel is a 2-in-1 detergent and rinse aid that cleans, polishes, and dries for 40+ washes.",
          },
          {
            q: "Why should water be present in the dishwasher salt tank?",
            a: "Dishwasher sensors detect the brine solution rather than dry salt. Keeping the salt reservoir filled protects internal parts and optimizes gel performance.",
          },
          {
            q: "How long does delivery take?",
            a: "We ship nationwide across Egypt via Bosta at a flat shipping fee, arriving within 1 to 3 business days.",
          },
          {
            q: "Do I need an account to order?",
            a: "No account is required—guest checkout is enabled with a minimum of just 1 item, payable via Cash on Delivery.",
          },
        ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C235B] text-center mb-10">
        {lang === "ar" ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
      </h1>
      <div className="space-y-3">
        {faqs.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-[#E5EAF2] bg-white overflow-hidden"
            >
              <button
                onClick={() => setOpenIdx(open ? null : idx)}
                className="flex w-full items-center justify-between p-5 text-start font-bold text-[#0C235B] cursor-pointer"
              >
                <span className="text-sm sm:text-base">{item.q}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 transition-transform ${
                    open ? "rotate-180" : ""
                  }`}
                />
              </button>
              {open && (
                <div className="border-t border-[#E5EAF2] px-5 py-4 text-sm leading-relaxed text-[#55637A] bg-[#F6F8FC]/60">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
