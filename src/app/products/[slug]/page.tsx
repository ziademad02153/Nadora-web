"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Minus,
  CheckCircle2,
  Truck,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import Product3DStage from "@/components/Product3DStage";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const { lang, t, products, addToCart } = useStore();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<"desc" | "ingredients" | "usage">("desc");

  const product = products.find((p) => p.slug === params?.slug) || products[0];
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);
  const isRtl = lang === "ar";

  const tabs = [
    { id: "desc" as const, label: lang === "ar" ? "الوصف" : "Description" },
    {
      id: "ingredients" as const,
      label: lang === "ar" ? "المكونات" : "Ingredients",
    },
    {
      id: "usage" as const,
      label: lang === "ar" ? "طريقة الاستخدام" : "How to Use",
    },
  ];

  const tabContent =
    tab === "desc"
      ? product.description[lang]
      : tab === "ingredients"
      ? product.ingredients[lang]
      : product.usage[lang];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/#products"
        className="inline-flex items-center gap-2 text-xs font-bold text-[#55637A] hover:text-[#050E26] mb-8"
      >
        {isRtl ? (
          <ArrowRight className="h-4 w-4" />
        ) : (
          <ArrowLeft className="h-4 w-4" />
        )}
        <span>{lang === "ar" ? "العودة للمنتجات" : "Back to Products"}</span>
      </Link>

      <div className="grid gap-10 lg:grid-cols-12 items-start">
        {/* 3D Product Image Stage */}
        <div className="lg:col-span-6 rounded-[2rem] border border-[#050E26]/8 bg-white p-6 sm:p-8 studio-shadow">
          <div className="relative h-[360px] sm:h-[440px] w-full rounded-2xl bg-white overflow-hidden">
            {product.badge && (
              <span className="absolute top-4 start-4 z-20 rounded-full bg-[#050E26] px-3.5 py-1 text-xs font-extrabold text-[#F5C438]">
                {product.badge[lang]}
              </span>
            )}
            <span className="absolute top-4 end-4 z-20 rounded-full bg-[#F8FAFD] px-3 py-1 font-latin text-xs font-bold text-[#050E26] border border-[#E5EAF2]">
              {product.weightOrVolume[lang]}
            </span>
            <Product3DStage
              src={product.image}
              alt={product.name[lang]}
              priority
              className="h-full"
            />
          </div>
        </div>

        {/* Product Details */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-[#050E26]">
              {product.name[lang]}
            </h1>
            <p className="mt-2 text-sm font-medium text-[#55637A]">
              {product.subtitle[lang]}
            </p>
          </div>

          <div className="flex items-baseline gap-3 border-y border-[#E5EAF2] py-4">
            <span className="font-latin text-3xl font-black text-[#050E26]">
              {product.price} {t.shop.egp}
            </span>
            {product.compareAtPrice && (
              <span className="text-base font-semibold text-[#55637A] line-through">
                {product.compareAtPrice} {t.shop.egp}
              </span>
            )}
            <span className="ms-auto rounded-xl bg-[#EEF3FA] px-3 py-1.5 font-latin text-xs font-bold text-[#050E26]">
              {product.weightOrVolume[lang]}
            </span>
          </div>

          {/* Highlights */}
          <ul className="grid sm:grid-cols-2 gap-2.5">
            {product.highlights[lang].map((h, i) => (
              <li
                key={i}
                className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#050E26]"
              >
                <CheckCircle2 className="h-4 w-4 text-[#1FA44B] shrink-0" />
                <span>{h}</span>
              </li>
            ))}
          </ul>

          {/* Qty & Add to Cart */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <div className="inline-flex items-center rounded-2xl border border-[#E5EAF2] bg-white p-1 self-start">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 text-[#050E26] hover:bg-[#F8FAFD] rounded-xl cursor-pointer"
                aria-label="Decrease"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-10 text-center text-base font-extrabold text-[#050E26]">
                {qty}
              </span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                disabled={qty >= product.stock}
                className="p-3 text-[#050E26] hover:bg-[#F8FAFD] rounded-xl cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                aria-label="Increase"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => addToCart(product, qty)}
              disabled={product.stock <= 0}
              className={`w-full sm:flex-1 rounded-2xl px-8 py-4 text-sm font-extrabold shadow-lg transition ${
                product.stock <= 0
                  ? "bg-[#E5EAF2] text-[#55637A] shadow-none cursor-not-allowed"
                  : "bg-[#050E26] text-white shadow-[#050E26]/20 hover:bg-[#1FA44B] cursor-pointer"
              }`}
            >
              {product.stock <= 0
                ? "نفدت الكمية حالياً"
                : `${t.shop.addToCart} — ${product.price * qty} ${t.shop.egp}`}
            </button>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl bg-white border border-[#E5EAF2] p-4 text-xs font-semibold text-[#55637A]">
            <Truck className="h-4 w-4 text-[#1FA44B] shrink-0" />
            <span>
              {lang === "ar"
                ? "شحن سريع عبر بوسطة (1–3 أيام عمل) • الدفع عند الاستلام فقط"
                : "Fast Bosta shipping (1–3 business days) • Cash on delivery only"}
            </span>
          </div>

          {/* Interactive Tabs */}
          <div className="rounded-3xl border border-[#E5EAF2] bg-white p-5">
            <div className="flex gap-2 border-b border-[#E5EAF2] pb-3">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                    tab === item.id
                      ? "bg-[#050E26] text-[#F5C438]"
                      : "text-[#55637A] hover:bg-[#F8FAFD]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={tab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="pt-4 text-sm leading-relaxed text-[#55637A]"
              >
                {tabContent}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Related Products with 3D Stage */}
      <div className="mt-20">
        <h2 className="text-2xl font-black text-[#050E26] mb-6">
          {lang === "ar" ? "منتجات أخرى من نادورا" : "More from NadoRa"}
        </h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {related.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="group rounded-3xl border border-[#050E26]/8 bg-white p-4 luxury-card-shadow transition hover:-translate-y-1"
            >
              <div className="relative h-48 w-full rounded-2xl bg-white mb-3 overflow-hidden">
                <Product3DStage
                  src={p.image}
                  alt={p.name[lang]}
                  className="h-48"
                />
              </div>
              <h3 className="text-sm font-extrabold text-[#050E26] group-hover:text-[#1FA44B]">
                {p.name[lang]}
              </h3>
              <p className="mt-1 font-latin text-sm font-black text-[#050E26]">
                {p.price} {t.shop.egp}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
