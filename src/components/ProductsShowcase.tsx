"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Eye, Sparkles, Gift, Truck } from "lucide-react";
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

        {/* Festive New Year 2026 Free Shipping Banner */}
        <div className="relative mb-8 overflow-hidden rounded-3xl border border-[#F5C438]/45 bg-gradient-to-r from-[#050E26] via-[#0F2357] to-[#050E26] p-5 sm:px-7 sm:py-5 text-white shadow-xl">
          <div className="pointer-events-none absolute -top-12 -end-12 h-36 w-36 rounded-full bg-[#F5C438]/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -start-12 h-36 w-36 rounded-full bg-[#D92027]/20 blur-2xl" />

          <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-start">
              <div className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#F5C438] to-[#D99B16] px-4 py-2 font-latin text-xl font-black tracking-tight text-[#050E26] shadow-md">
                2026
              </div>
              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-base sm:text-lg font-black text-white">
                    {lang === "ar"
                      ? "عروض رأس السنة الجديدة"
                      : "New Year Season Offers"}
                  </span>
                  <span className="rounded-full bg-[#D92027] px-2.5 py-0.5 text-[11px] font-black text-white shadow-xs">
                    {lang === "ar" ? "خصم 40%" : "40% OFF"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-white/80">
                  {lang === "ar"
                    ? "أسعار خاصة على جميع منتجات ومجموعات نادورا لفترة محدودة"
                    : "Special limited-time prices on all NadoRa products & bundles"}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-2xl border border-[#1FA44B]/40 bg-[#1FA44B] px-5 py-2.5 text-xs sm:text-sm font-black text-white shadow-lg whitespace-nowrap">
              <Truck className="h-4 w-4" />
              <span>
                {lang === "ar"
                  ? "توصيل مجاني لجميع المحافظات"
                  : "FREE Shipping Nationwide"}
              </span>
            </div>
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
                  {lang === "ar" ? "عروض آخر السنة 2026 💙" : "Year-End 2026 Offers 💙"}
                </h3>
                <p className="text-xs font-medium text-[#55637A]">
                  {lang === "ar"
                    ? "التوصيل مجاناً لجميع المحافظات والدفع عند الاستلام — والخصم بيتحسب تلقائياً في السلة:"
                    : "Free shipping nationwide & Cash on Delivery — multi-pack discounts apply automatically in cart:"}
                </p>
              </div>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {(lang === "ar"
                ? [
                    { buy: "مجموعة جل + ملح سادة", gift: "1 بـ 380 ج • 2 بـ 630 ج" },
                    { buy: "مجموعة جل + ملح ليمون", gift: "1 بـ 395 ج • 2 بـ 660 ج" },
                    { buy: "عبوة مسحوق الجل", gift: "1 بـ 240 • 2 بـ 420 • 3 بـ 510 ج" },
                    { buy: "ملح سادة", gift: "1 بـ 200 • 2 بـ 350 • 3 بـ 450 ج" },
                    { buy: "ملح ليمون", gift: "1 بـ 220 • 2 بـ 370 • 3 بـ 460 ج" },
                  ]
                : [
                    { buy: "Classic Bundle", gift: "1: 380 • 2: 630 EGP" },
                    { buy: "Lemon Bundle", gift: "1: 395 • 2: 660 EGP" },
                    { buy: "Dishwasher Gel", gift: "1: 240 • 2: 420 • 3: 510 EGP" },
                    { buy: "Classic Salt", gift: "1: 200 • 2: 350 • 3: 450 EGP" },
                    { buy: "Lemon Salt", gift: "1: 220 • 2: 370 • 3: 460 EGP" },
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
              <div>
                {/* Top Badge Row (cleanly above image, never overlapping bottle/box) */}
                <div className="mb-3 flex items-center justify-between gap-2 min-h-[28px]">
                  {product.badge ? (
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold shadow-xs ${badgeClass(
                        product.badge.tone
                      )}`}
                    >
                      {product.badge[lang]}
                      {product.compareAtPrice &&
                        product.compareAtPrice > product.price &&
                        !/وفر|وفّر|Save/i.test(product.badge[lang]) &&
                        (lang === "ar"
                          ? ` • وفر ${product.compareAtPrice - product.price} ${t.shop.egp}`
                          : ` • Save ${product.compareAtPrice - product.price} ${t.shop.egp}`)}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="rounded-full bg-[#F8FAFD] px-2.5 py-1 font-latin text-[11px] font-bold text-[#050E26] border border-[#E5EAF2]">
                    {product.weightOrVolume[lang]}
                  </span>
                </div>

                {/* 3D Seamless White Stage */}
                <Link
                  href={`/products/${product.slug}`}
                  className="relative block h-60 w-full overflow-hidden rounded-2xl bg-white mb-5"
                >
                  <Product3DStage
                    src={product.image}
                    alt={product.name[lang]}
                    className="h-60"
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
