"use client";

import React, { useState } from "react";
import { Search, PackageCheck, Truck, Clock, CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Order, OrderStatus } from "@/lib/supabase";

export default function TrackOrderPage() {
  const { lang, t, orders } = useStore();
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(false);
  const [remoteMatch, setRemoteMatch] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);

  const localMatch = orders.find(
    (o) =>
      o.orderNumber.toLowerCase() === query.trim().toLowerCase() ||
      o.phone === query.trim()
  );
  const match = remoteMatch || localMatch;

  const statusLabel = (s: OrderStatus) => {
    const map: Record<OrderStatus, { ar: string; en: string }> = {
      pending: { ar: "قيد المراجعة", en: "Pending Review" },
      confirmed: { ar: "تم التأكيد", en: "Confirmed" },
      shipped_bosta: { ar: "تم الشحن عبر بوسطة", en: "Shipped via Bosta" },
      delivered: { ar: "تم التسليم", en: "Delivered" },
      cancelled: { ar: "ملغي", en: "Cancelled" },
    };
    return map[s][lang];
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    setRemoteMatch(null);
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/orders?query=${encodeURIComponent(query.trim())}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.order) setRemoteMatch(data.order);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0C235B]/8 px-3.5 py-1 text-xs font-extrabold text-[#0C235B]">
          <Truck className="h-3.5 w-3.5 text-[#1F9D45]" />
          {lang === "ar" ? "تتبع شحنة بوسطة" : "BOSTA ORDER TRACKING"}
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#0C235B]">
          {t.nav.track}
        </h1>
        <p className="mt-2 text-sm text-[#55637A]">
          {lang === "ar"
            ? "أدخل رقم الطلب (مثال: NDR-1042) أو رقم الموبايل لمتابعة حالة شحنتك."
            : "Enter your order number (e.g. NDR-1042) or phone number to track your shipment."}
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 mb-8">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-4 h-4 w-4 text-[#55637A]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === "ar"
                ? "رقم الطلب (NDR-1042) أو رقم الموبايل..."
                : "Order # (NDR-1042) or phone..."
            }
            className="w-full rounded-2xl border border-[#E5EAF2] bg-white py-4 ps-11 pe-4 text-sm font-semibold text-[#0C235B] shadow-xs focus:border-[#0C235B] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-2xl bg-[#0C235B] px-7 py-4 text-sm font-extrabold text-white hover:bg-[#071538] cursor-pointer sm:shrink-0 w-full sm:w-auto"
        >
          {lang === "ar" ? "تتبع" : "Track"}
        </button>
      </form>

      {searched && !loading && !match && (
        <div className="rounded-3xl border border-[#E5EAF2] bg-white p-8 text-center text-sm font-semibold text-[#55637A]">
          {lang === "ar"
            ? "لم يتم العثور على طلب بهذا الرقم. تأكد من رقم الطلب أو جرب NDR-1042."
            : "No matching order found. Double check your order number or try NDR-1042."}
        </div>
      )}

      {match && (
        <div className="rounded-3xl border border-[#E5EAF2] bg-white p-6 sm:p-8 studio-shadow space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5EAF2] pb-5">
            <div>
              <p className="text-xs font-bold text-[#55637A]">
                {lang === "ar" ? "رقم الطلب" : "Order Number"}
              </p>
              <h2 className="font-latin text-2xl font-extrabold text-[#0C235B]">
                {match.orderNumber}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F9D45]/12 px-4 py-1.5 text-xs font-extrabold text-[#1F9D45]">
              <PackageCheck className="h-4 w-4" />
              {statusLabel(match.status)}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-2xl bg-[#F6F8FC] p-4">
              <p className="text-xs font-bold text-[#55637A]">
                {lang === "ar" ? "العميل والعنوان" : "Recipient & Address"}
              </p>
              <p className="mt-1 font-bold text-[#0C235B]">
                {match.firstName} {match.lastName}
              </p>
              <p className="text-xs text-[#55637A] mt-0.5">
                {lang === "ar" ? match.cityNameAr : match.cityNameEn} —{" "}
                {match.zone}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F6F8FC] p-4">
              <p className="text-xs font-bold text-[#55637A]">
                {lang === "ar" ? "رقم تتبع بوسطة" : "Bosta Tracking #"}
              </p>
              <p className="mt-1 font-latin font-extrabold text-[#0C235B]">
                {match.bostaTrackingNumber ? (
                  <a
                    href={
                      match.bostaTrackingUrl ||
                      `https://bosta.co/ar-eg/tracking-shipments?shipment-number=${match.bostaTrackingNumber}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#1F9D45] underline hover:opacity-80"
                  >
                    {match.bostaTrackingNumber}
                  </a>
                ) : lang === "ar" ? (
                  "سيتم الإصدار عند الشحن"
                ) : (
                  "Pending dispatch"
                )}
              </p>
              <p className="text-xs text-[#55637A] mt-0.5">
                {lang === "ar" ? "الإجمالي:" : "Total:"} {match.total}{" "}
                {t.shop.egp}
              </p>
            </div>
          </div>

          {/* Visual Timeline */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              {
                icon: Clock,
                label: lang === "ar" ? "تم الاستلام" : "Received",
                active: true,
              },
              {
                icon: Truck,
                label: lang === "ar" ? "مع بوسطة" : "With Bosta",
                active:
                  match.status === "shipped_bosta" ||
                  match.status === "delivered",
              },
              {
                icon: CheckCircle2,
                label: lang === "ar" ? "تم التسليم" : "Delivered",
                active: match.status === "delivered",
              },
            ].map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={i}
                  className={`flex flex-col items-center rounded-2xl p-3 text-center border ${
                    step.active
                      ? "border-[#1F9D45]/30 bg-[#1F9D45]/8 text-[#0C235B]"
                      : "border-[#E5EAF2] bg-[#F6F8FC] text-[#55637A]/60"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 mb-1.5 ${
                      step.active ? "text-[#1F9D45]" : ""
                    }`}
                  />
                  <span className="text-xs font-bold">{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
