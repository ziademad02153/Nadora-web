"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Eye, Sparkles, Gift } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCategory } from "@/lib/products";
import Product3DStage from "./Product3DStage";

export default function ProductsShowcase() {
  const { lang, t, products, addToCart } = useStore();
  const [filter, setFilter] = useState<"all" | ProductCategory>("all");

  useEffect(() => {
    const saved = sessionStorage.getItem("nadora_filter") as
      | "all"
      | ProductCategory
      | null;
    if (saved) {
      setFilter(saved);
      sessionStorage.removeItem("nadora_filter");
    }
    const handler = (e: Event) => {
      const cat = (e as CustomEvent<"all" | ProductCategory>).detail;
      if (cat) setFilter(cat);
    };
    window.addEventListener("nadora:filter", handler);
    return () => window.removeEventListener("nadora:filter", handler);
  }, []);

  const filtered =
    filter === "all"
      ? products
      : products.filter((p) => p.category === filter);

  const filters: { id: "all" | ProductCategory; label: string }[] = [
    { id: "all", label: t.shop.filterAll },
    { id: "bundle", label: t.shop.filterBundle },
    { id: "gel", label: t.shop.filterGel },
    { id: "salt", label: t.shop.filterSalt },
  ];

  const badgeClass = (tone?: "crimson" | "citrus" | "leaf" | "navy") => {
    switch (tone) {
      case "crimson":
        return "bg-[#D92027] text-white";
      case "citrus":
        return "bg-[#F5C438] text-[#050E26]";
      case "leaf":
        return "bg-[#1FA44B] text-white";
      default:
        return "bg-[#050E26] text-white";
    }
  };

  return (
    <section id="products" className="py-14 sm:py-20 lg:py-24 bg-[#F8FAFD]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1FA44B]">
              <span className="h-0.5 w-5 rounded-full bg-[#1FA44B]" />
              <span>{t.shop.eyebrow}</span>
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-black text-[#050E26]">
              {t.shop.title}
            </h2>
          </div>

          <div className="flex w-full md:w-auto overflow-x-auto gap-2 rounded-2xl border border-[#E5EAF2] bg-white p-1.5 shadow-xs scrollbar-none">
            {filters.map((f) => {
              const active = filter === f.id;
              const isBundle = f.id === "bundle";
              return (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer border ${
                    active
                      ? "bg-[#050E26] text-[#F5C438] border-[#050E26] shadow-sm"
                      : isBundle
                      ? "bg-[#FFFBEB] text-[#050E26] border-[#F5C438]/70 hover:border-[#F5C438] hover:bg-[#FEF3C7]"
                      : "bg-[#F8FAFD] text-[#050E26] border-[#E5EAF2] hover:border-[#050E26]/30 hover:bg-white"
                  }`}
                >
                  {isBundle && (
                    <Sparkles
                      className={`h-3.5 w-3.5 shrink-0 animate-pulse ${
                        active ? "text-[#F5C438]" : "text-[#D97706]"
                      }`}
                    />
                  )}
                  <span>{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* December Gift Offers Banner (shown in Offers & Bundles) */}
        {filter === "bundle" && (
          <div className="mb-8 rounded-3xl border border-[#1FA44B]/25 bg-gradient-to-br from-[#F0FDF4] via-white to-[#FFFBEB] p-5 sm:p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1FA44B] text-white shadow-xs">
                <Gift className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#050E26]">
                  {lang === "ar" ? "عروض هدايا ديسمبر المجانية" : "December Free Gift Offers"}
                </h3>
                <p className="text-xs font-medium text-[#55637A]">
                  {lang === "ar"
                    ? "تُضاف الهدايا تلقائياً إلى سلة المشتريات عند تحقيق أي من الشروط التالية:"
                    : "Gifts are automatically added to your cart when you meet any of these tiers:"}
                </p>
              </div>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {(lang === "ar"
                ? [
                    { buy: "4 عبوات جل", gift: "عبوة جل هدية" },
                    { buy: "3 عبوات ملح سادة", gift: "عبوة ملح سادة هدية" },
                    { buy: "3 عبوات ملح ليمون", gift: "عبوة ملح سادة هدية" },
                    { buy: "مجموعة + أي منتج آخر", gift: "عبوة ملح سادة هدية" },
                    { buy: "مجموعتان (سادة أو ليمون)", gift: "عبوة ملح سادة هدية" },
                  ]
                : [
                    { buy: "4 Gel Bottles", gift: "Free Gel Bottle" },
                    { buy: "3 Classic Salt", gift: "Free Classic Salt" },
                    { buy: "3 Lemon Salt", gift: "Free Classic Salt" },
                    { buy: "Bundle + Any Product", gift: "Free Classic Salt" },
                    { buy: "2 Bundles (Any)", gift: "Free Classic Salt" },
                  ]
              ).map((offer, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-2xl border border-[#1FA44B]/20 bg-white p-3.5 shadow-2xs"
                >
                  <span className="text-xs font-extrabold text-[#050E26]">
                    {offer.buy}
                  </span>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-black text-[#1FA44B]">
                    <Gift className="h-3.5 w-3.5 shrink-0" />
                    {offer.gift}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Product Grid */}
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <motion.div
              layout
              key={product.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35 }}
              className="group relative overflow-hidden flex flex-col justify-between rounded-[2rem] border border-[#050E26]/8 bg-white p-5 luxury-card-shadow transition-all duration-300 hover:-translate-y-1.5 hover:border-[#050E26]/20"
            >
              {product.compareAtPrice &&
                product.compareAtPrice > product.price &&
                !product.badge?.[lang]?.includes("وفر") &&
                !product.badge?.[lang]?.includes("Save") && (
                <div className="pointer-events-none absolute top-0 left-0 z-30 h-24 w-24 overflow-hidden">
                  <div className="absolute top-[18px] -left-[30px] w-[132px] -rotate-45 bg-gradient-to-r from-[#D92027] via-[#E63946] to-[#D92027] py-1 text-center text-[11px] font-black tracking-tight text-white shadow-md ring-1 ring-white/30">
                    {lang === "ar"
                      ? `وفر ${product.compareAtPrice - product.price} ${t.shop.egp}`
                      : `Save ${product.compareAtPrice - product.price} ${t.shop.egp}`}
                  </div>
                </div>
              )}
              <div>
                {/* 3D Seamless White Stage */}
                <Link
                  href={`/products/${product.slug}`}
                  className="relative block h-64 w-full overflow-hidden rounded-2xl bg-white mb-5"
                >
                  {product.badge && (
                    <span
                      className={`absolute top-3 start-3 z-20 rounded-full px-3 py-1 text-[11px] font-extrabold shadow-xs ${badgeClass(
                        product.badge.tone
                      )}`}
                    >
                      {product.badge[lang]}
                    </span>
                  )}
                  <span className="absolute bottom-3 end-3 z-20 rounded-full bg-[#F8FAFD] px-2.5 py-1 font-latin text-[11px] font-bold text-[#050E26] border border-[#E5EAF2]">
                    {product.weightOrVolume[lang]}
                  </span>

                  <Product3DStage
                    src={product.image}
                    alt={product.name[lang]}
                    className="h-64"
                  />
                </Link>

                {/* Info */}
                <Link href={`/products/${product.slug}`}>
                  <h3 className="text-lg font-extrabold text-[#050E26] group-hover:text-[#1FA44B] transition">
                    {product.name[lang]}
                  </h3>
                </Link>
                <p className="mt-1 text-xs font-medium text-[#55637A] line-clamp-2">
                  {product.subtitle[lang]}
                </p>
              </div>

              {/* Price + Actions */}
              <div className="mt-6 flex items-center justify-between border-t border-[#E5EAF2] pt-4">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-latin text-2xl font-black text-[#050E26]">
                      {product.price} {t.shop.egp}
                    </span>
                    {product.compareAtPrice && (
                      <span className="text-xs font-semibold text-[#55637A] line-through">
                        {product.compareAtPrice} {t.shop.egp}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/products/${product.slug}`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5EAF2] text-[#55637A] transition hover:border-[#050E26] hover:text-[#050E26]"
                    aria-label={t.shop.viewDetails}
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => addToCart(product, 1)}
                    disabled={product.stock <= 0}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                      product.stock <= 0
                        ? "bg-[#E5EAF2] text-[#55637A] cursor-not-allowed"
                        : "bg-[#050E26] text-white hover:bg-[#1FA44B] cursor-pointer"
                    }`}
                  >
                    {product.stock > 0 && <Plus className="h-3.5 w-3.5" />}
                    <span>
                      {product.stock <= 0 ? "نفدت الكمية" : t.shop.addToCart}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
