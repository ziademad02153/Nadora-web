"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { calculateCartItemTotal } from "@/lib/products";

export default function CartDrawer() {
  const {
    lang,
    t,
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQty,
    removeFromCart,
    shippingFee,
    subtotal,
    total,
    gifts,
  } = useStore();

  const isRtl = lang === "ar";

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-[#071538]/40 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: isRtl ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "-100%" : "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className={`fixed top-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl ${
              isRtl ? "left-0" : "right-0"
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E5EAF2] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0C235B]/8 text-[#0C235B]">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-[#0C235B]">
                  {t.cart.title}
                </h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="rounded-xl p-2 text-[#55637A] transition hover:bg-[#F6F8FC] hover:text-[#0C235B] cursor-pointer"
                aria-label="Close Cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Bosta Shipping Banner */}
            <div className="flex items-center gap-2.5 bg-[#F6F8FC] px-6 py-3 text-xs font-semibold text-[#0C235B] border-b border-[#E5EAF2]">
              <Truck className="h-4 w-4 text-[#1F9D45] shrink-0" />
              <span>
                {lang === "ar"
                  ? "شحن سريع لجميع المحافظات (1–3 أيام عمل)"
                  : "Fast delivery across all governorates (1–3 business days)"}
              </span>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F6F8FC] text-[#55637A]">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <p className="text-base font-bold text-[#0C235B]">
                    {t.cart.empty}
                  </p>
                  <p className="mt-1.5 max-w-xs text-sm text-[#55637A]">
                    {t.cart.emptyHint}
                  </p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="mt-6 rounded-xl bg-[#0C235B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#071538] cursor-pointer"
                  >
                    {t.cart.browseBtn}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex gap-4 rounded-2xl border border-[#E5EAF2] bg-[#F6F8FC]/60 p-3.5"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white border border-[#E5EAF2]">
                        <Image
                          src={product.image}
                          alt={product.name[lang]}
                          fill
                          className="object-contain p-1.5"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-[#0C235B] leading-snug">
                              {product.name[lang]}
                            </h3>
                            <p className="text-xs text-[#55637A] mt-0.5">
                              {product.weightOrVolume[lang]}
                            </p>
                          </div>
                          <button
                            onClick={() => removeFromCart(product.id)}
                            className="text-[#55637A] hover:text-[#D92027] transition cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-xl border border-[#E5EAF2] bg-white p-0.5">
                            <button
                              onClick={() => updateQty(product.id, quantity - 1)}
                              className="p-1.5 text-[#0C235B] hover:bg-[#F6F8FC] rounded-lg cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-7 text-center text-xs font-bold text-[#0C235B]">
                              {quantity}
                            </span>
                            <button
                              onClick={() => updateQty(product.id, quantity + 1)}
                              disabled={quantity >= product.stock}
                              className="p-1.5 text-[#0C235B] hover:bg-[#F6F8FC] rounded-lg cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-extrabold text-[#0C235B]">
                            {calculateCartItemTotal(product.id, quantity, product.price)} {t.shop.egp}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Summary */}
            {cart.length > 0 && (
              <div className="border-t border-[#E5EAF2] bg-[#F6F8FC] p-6 space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#55637A]">
                    <span>{t.cart.subtotal}</span>
                    <span className="font-semibold text-[#0C235B]">
                      {subtotal} {t.shop.egp}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#55637A]">
                    <span>{t.cart.shipping}</span>
                    <span className={`font-semibold ${shippingFee === 0 ? "text-[#1F9D45] font-bold" : "text-[#0C235B]"}`}>
                      {shippingFee === 0
                        ? lang === "ar"
                          ? "شحن مجاني"
                          : "Free"
                        : `${shippingFee} ${t.shop.egp}`}
                    </span>
                  </div>
                  {gifts.length > 0 && (
                    <div className="rounded-xl bg-[#1F9D45]/10 px-3 py-2 text-xs font-bold text-[#1F9D45] space-y-1">
                      <p>{lang === "ar" ? "هدايا ديسمبر المجانية:" : "December Free Gifts:"}</p>
                      {gifts.map((g) => (
                        <p key={g.sku}>
                          • {g.quantity}× {lang === "ar" ? g.nameAr : g.nameEn}
                        </p>
                      ))}
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#E5EAF2] pt-2.5 text-base font-extrabold text-[#0C235B]">
                    <span>{t.cart.total}</span>
                    <span>
                      {total} {t.shop.egp}
                    </span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0C235B] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0C235B]/20 transition hover:bg-[#071538]"
                >
                  <span>{t.cart.checkoutBtn}</span>
                  {isRtl ? (
                    <ArrowLeft className="h-4 w-4" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
