"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  Truck,
  Banknote,
  CheckCircle2,
  AlertCircle,
  Home,
  Briefcase,
  ExternalLink,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BOSTA_CITIES } from "@/lib/bosta-locations";
import { SITE_DEFAULTS } from "@/lib/products";
import { Order } from "@/lib/supabase";
import { WhatsAppIcon } from "@/components/SocialIcons";
import SearchableSelect from "@/components/SearchableSelect";

type FieldErrors = Partial<
  Record<
    | "firstName"
    | "lastName"
    | "phone"
    | "secondPhone"
    | "email"
    | "streetAddress"
    | "buildingNumber"
    | "floor"
    | "apartment",
    string
  >
>;

interface CheckoutDistrictOption {
  districtId: string;
  nameAr: string;
  nameEn: string;
}

interface CheckoutZoneGroupOption {
  zoneId: string;
  nameAr: string;
  nameEn: string;
  districts: CheckoutDistrictOption[];
}

interface CheckoutCityOption {
  cityId?: string;
  code: string;
  nameAr: string;
  nameEn: string;
  zones: CheckoutZoneGroupOption[];
}

const FALLBACK_CITY_OPTIONS: CheckoutCityOption[] = BOSTA_CITIES.map((c) => ({
  code: c.code,
  nameAr: c.nameAr,
  nameEn: c.nameEn,
  zones: c.zones.map((z, idx) => ({
    zoneId: `${c.code}-z-${idx}`,
    nameAr: z.nameAr,
    nameEn: z.nameEn,
    districts: [
      {
        districtId: `${c.code}-d-${idx}`,
        nameAr: z.nameAr,
        nameEn: z.nameEn,
      },
    ],
  })),
}));

const EGYPT_MOBILE_REGEX = /^01[0125][0-9]{8}$/;

export default function CheckoutPage() {
  const {
    lang,
    t,
    cart,
    subtotal,
    shippingFee,
    total,
    gifts,
    createOrder,
    clearCart,
  } = useStore();

  const [cities, setCities] = useState<CheckoutCityOption[]>(FALLBACK_CITY_OPTIONS);
  const [liveZonesLoaded, setLiveZonesLoaded] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [secondPhone, setSecondPhone] = useState("");
  const [email, setEmail] = useState("");

  const [cityCode, setCityCode] = useState(FALLBACK_CITY_OPTIONS[0].code);
  const [zoneId, setZoneId] = useState(FALLBACK_CITY_OPTIONS[0].zones[0].zoneId);
  const [districtId, setDistrictId] = useState(
    FALLBACK_CITY_OPTIONS[0].zones[0].districts[0].districtId
  );

  const [streetAddress, setStreetAddress] = useState("");
  const [secondLine, setSecondLine] = useState("");
  const [buildingNumber, setBuildingNumber] = useState("");
  const [floor, setFloor] = useState("");
  const [apartment, setApartment] = useState("");
  const [isWorkAddress, setIsWorkAddress] = useState(false);
  const [notes, setNotes] = useState("");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  React.useEffect(() => {
    fetch("/api/bosta/zones")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok && Array.isArray(data.cities) && data.cities.length > 0) {
          const mapped: CheckoutCityOption[] = data.cities.map(
            (c: {
              cityId: string;
              cityCode: string;
              nameAr: string;
              nameEn: string;
              zones: CheckoutZoneGroupOption[];
            }) => ({
              cityId: c.cityId,
              code: c.cityCode,
              nameAr: c.nameAr,
              nameEn: c.nameEn,
              zones: c.zones,
            })
          );
          const firstCity = mapped[0];
          const firstZone = firstCity.zones[0];
          const firstDist = firstZone?.districts[0];
          setCities(mapped);
          setCityCode(firstCity.code);
          if (firstZone) setZoneId(firstZone.zoneId);
          if (firstDist) setDistrictId(firstDist.districtId);
          setLiveZonesLoaded(true);
        }
      })
      .catch(() => {
        // Fallback cities remain active
      });
  }, []);

  const selectedCity =
    cities.find((c) => c.code === cityCode) || cities[0];

  const selectedZone =
    selectedCity.zones.find((z) => z.zoneId === zoneId) || selectedCity.zones[0];

  const selectedDistrict =
    selectedZone.districts.find((d) => d.districtId === districtId) ||
    selectedZone.districts[0];

  const handleCityChange = (code: string) => {
    setCityCode(code);
    const city = cities.find((c) => c.code === code);
    const firstZ = city?.zones[0];
    const firstD = firstZ?.districts[0];
    if (firstZ) setZoneId(firstZ.zoneId);
    if (firstD) setDistrictId(firstD.districtId);
  };

  const handleZoneChange = (newZoneId: string) => {
    setZoneId(newZoneId);
    const z = selectedCity.zones.find((item) => item.zoneId === newZoneId);
    const firstD = z?.districts[0];
    if (firstD) setDistrictId(firstD.districtId);
  };

  const handlePhoneChange = (val: string) => {
    const digitsOnly = val.replace(/\D/g, "").slice(0, 11);
    setPhone(digitsOnly);
    if (fieldErrors.phone) {
      setFieldErrors((prev) => ({ ...prev, phone: undefined }));
    }
  };

  const handleSecondPhoneChange = (val: string) => {
    const digitsOnly = val.replace(/\D/g, "").slice(0, 11);
    setSecondPhone(digitsOnly);
    if (fieldErrors.secondPhone) {
      setFieldErrors((prev) => ({ ...prev, secondPhone: undefined }));
    }
  };

  const validateAll = (): boolean => {
    const errs: FieldErrors = {};

    if (firstName.trim().length < 2) {
      errs.firstName =
        lang === "ar" ? "الاسم الأول مطلوب (حرفين على الأقل)" : "First name is required";
    }
    if (lastName.trim().length < 2) {
      errs.lastName =
        lang === "ar" ? "الاسم الأخير مطلوب (حرفين على الأقل)" : "Last name is required";
    }
    if (!EGYPT_MOBILE_REGEX.test(phone.trim())) {
      errs.phone =
        lang === "ar"
          ? "أدخل رقم موبايل مصري صحيح (11 رقم يبدأ بـ 010 / 011 / 012 / 015)"
          : "Enter a valid 11-digit Egyptian mobile (010/011/012/015)";
    }
    if (secondPhone.trim().length > 0 && !EGYPT_MOBILE_REGEX.test(secondPhone.trim())) {
      errs.secondPhone =
        lang === "ar"
          ? "رقم الموبايل الإضافي يجب أن يكون 11 رقم مصري صحيح أو يُترك فارغاً"
          : "Second mobile must be a valid 11-digit Egyptian number or left blank";
    }
    if (email.trim().length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email =
        lang === "ar" ? "صيغة البريد الإلكتروني غير صحيحة" : "Invalid email address";
    }
    if (streetAddress.trim().length < 4) {
      errs.streetAddress =
        lang === "ar"
          ? "اسم الشارع والعنوان التفصيلي مطلوب"
          : "Street address is required";
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setFormError(
        lang === "ar"
          ? "يرجى مراجعة واستكمال جميع الحقول المطلوبة (*) بشكل صحيح لإرسال الطلب لبوسطة"
          : "Please fill in all required (*) fields correctly to dispatch your order."
      );
      return false;
    }
    setFormError("");
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setFormError(
        lang === "ar" ? "سلة المشتريات فارغة" : "Your cart is empty."
      );
      return;
    }
    if (!validateAll()) return;

    setSubmitting(true);
    setFormError("");
    const orderNumber = `NDR-${Math.floor(100000 + Math.random() * 900000)}`;

    const realCityId = liveZonesLoaded ? selectedCity.cityId : undefined;
    const realDistrictId = liveZonesLoaded ? selectedDistrict.districtId : undefined;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      createdAt: new Date().toISOString(),
      status: "pending",
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      secondPhone: secondPhone.trim() || undefined,
      email: email.trim() || undefined,
      cityCode: selectedCity.code,
      cityId: realCityId,
      cityNameAr: selectedCity.nameAr,
      cityNameEn: selectedCity.nameEn,
      zoneId: selectedZone.zoneId,
      zone: selectedZone.nameAr,
      zoneNameEn: selectedZone.nameEn,
      districtId: realDistrictId,
      districtNameAr: selectedDistrict.nameAr,
      districtNameEn: selectedDistrict.nameEn,
      streetAddress: streetAddress.trim(),
      secondLine: secondLine.trim() || undefined,
      buildingNumber: buildingNumber.trim(),
      floor: floor.trim(),
      apartment: apartment.trim(),
      isWorkAddress,
      notes: notes.trim() || undefined,
      paymentMethod: "cod",
      items: cart.map((c) => ({
        productId: c.product.id,
        slug: c.product.slug,
        sku: c.product.sku,
        nameAr: c.product.name.ar,
        nameEn: c.product.name.en,
        price: c.product.price,
        quantity: c.quantity,
        image: c.product.image,
      })),
      subtotal,
      discount: 0,
      shippingFee,
      total,
      gifts: gifts.length > 0 ? gifts : undefined,
    };

    const result = await createOrder(newOrder);
    if (!result.ok) {
      setFormError(
        result.error ||
          "تعذر تسجيل الطلب مع بوسطة حالياً، يرجى مراجعة البيانات والمحاولة مرة أخرى"
      );
      setSubmitting(false);
      return;
    }

    clearCart();
    setCompletedOrder(result.order || newOrder);
    setSubmitting(false);
  };

  const inputClass = (hasErr?: string) =>
    `w-full rounded-xl border px-4 py-3 text-sm font-semibold text-[#050E26] focus:bg-white focus:outline-none transition ${
      hasErr
        ? "border-[#D92027] bg-[#D92027]/5"
        : "border-[#E5EAF2] bg-[#F8FAFD] focus:border-[#050E26]"
    }`;

  if (completedOrder) {
    const fullDistrictLabel =
      completedOrder.districtNameAr &&
      completedOrder.districtNameAr !== completedOrder.zone
        ? `${completedOrder.zone} (${completedOrder.districtNameAr})`
        : completedOrder.zone;

    const waText = encodeURIComponent(
      `مرحباً نادورا، تم تأكيد طلبي رقم ${completedOrder.orderNumber}${
        completedOrder.bostaTrackingNumber
          ? `\nرقم تتبع بوسطة: ${completedOrder.bostaTrackingNumber}`
          : ""
      }\nالاسم: ${completedOrder.firstName} ${completedOrder.lastName}\nالموبايل: ${
        completedOrder.phone
      }${
        completedOrder.secondPhone ? ` / ${completedOrder.secondPhone}` : ""
      }\nالعنوان: ${completedOrder.cityNameAr} - ${fullDistrictLabel}، ${
        completedOrder.streetAddress
      } (عمارة ${completedOrder.buildingNumber}، دور ${
        completedOrder.floor
      }، شقة ${completedOrder.apartment})\nالدفع: عند الاستلام\nالإجمالي: ${
        completedOrder.total
      } ج.م`
    );

    const bostaTrackHref =
      completedOrder.bostaTrackingUrl ||
      (completedOrder.bostaTrackingNumber
        ? `https://bosta.co/ar-eg/tracking-shipments?shipment-number=${completedOrder.bostaTrackingNumber}`
        : null);

    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-[2rem] border border-[#E5EAF2] bg-white p-6 sm:p-10 text-center studio-shadow space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1FA44B]/12 text-[#1FA44B]">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1FA44B]">
              {lang === "ar"
                ? "تم تسجيل الطلب وإرساله لمخزن بوسطة فوراً"
                : "ORDER DISPATCHED TO BOSTA"}
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#050E26]">
              {lang === "ar"
                ? `رقم الطلب: ${completedOrder.orderNumber}`
                : `Order #${completedOrder.orderNumber}`}
            </h1>
            <p className="mt-2 text-sm text-[#55637A]">
              {lang === "ar"
                ? "تم إرسال طلبك أوتوماتيكياً لمخزن بوسطة للتجهيز والشحن خلال 1–3 أيام عمل."
                : "Your order has been sent directly to Bosta Fulfillment for delivery within 1–3 business days."}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F8FAFD] p-5 text-start text-sm space-y-2.5 border border-[#E5EAF2]">
            {completedOrder.bostaTrackingNumber && (
              <div className="flex items-center justify-between border-b border-[#E5EAF2] pb-2.5">
                <span className="text-[#55637A]">
                  {lang === "ar" ? "رقم تتبع بوسطة:" : "Bosta Tracking #:"}
                </span>
                <span className="font-latin font-extrabold text-[#1FA44B]">
                  {completedOrder.bostaTrackingNumber}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <span className="text-[#55637A]">
                {lang === "ar" ? "المستلم:" : "Recipient:"}
              </span>
              <span className="font-bold text-[#050E26]">
                {completedOrder.firstName} {completedOrder.lastName}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#55637A]">
                {lang === "ar" ? "المحافظة / الحي:" : "City / District:"}
              </span>
              <span className="font-bold text-[#050E26] text-end">
                {completedOrder.cityNameAr} - {fullDistrictLabel}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#55637A]">
                {lang === "ar" ? "الدفع:" : "Payment:"}
              </span>
              <span className="font-bold text-[#1FA44B]">
                {lang === "ar" ? "كاش عند الاستلام" : "Cash on Delivery"}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E5EAF2] pt-2.5">
              <span className="text-[#55637A]">
                {lang === "ar" ? "الإجمالي المطلوب عند الاستلام:" : "COD Total:"}
              </span>
              <span className="font-extrabold text-[#050E26]">
                {completedOrder.total} {t.shop.egp}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2">
            {bostaTrackHref && (
              <a
                href={bostaTrackHref}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#050E26] px-6 py-4 text-sm font-extrabold text-[#F5C438] shadow-lg hover:opacity-95"
              >
                <Truck className="h-4 w-4" />
                <span>تتبع شحنتك مباشرة على بوسطة</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={`https://wa.me/${SITE_DEFAULTS.whatsappNumber}?text=${waText}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1FA44B] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#1FA44B]/20 hover:opacity-95"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>
                  {lang === "ar"
                    ? "إرسال نسخة لواتساب نادورا"
                    : "Send Copy on WhatsApp"}
                </span>
              </a>
              <Link
                href={`/track?order=${completedOrder.orderNumber}`}
                className="flex-1 inline-flex items-center justify-center rounded-2xl border border-[#E5EAF2] bg-white px-6 py-3.5 text-sm font-bold text-[#050E26] hover:bg-[#F8FAFD]"
              >
                {lang === "ar" ? "صفحة تتبع الطلبات" : "Track Order Page"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1FA44B]">
          <ShieldCheck className="h-4 w-4" />
          {lang === "ar"
            ? "ربط مباشر مع مخزن بوسطة • الدفع عند الاستلام"
            : "DIRECT BOSTA FULFILLMENT • CASH ON DELIVERY"}
        </span>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#050E26]">
          {lang === "ar" ? "إتمام الطلب والشحن" : "Checkout"}
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-3xl border border-[#E5EAF2] bg-white p-12 text-center">
          <p className="text-lg font-bold text-[#050E26]">{t.cart.empty}</p>
          <Link
            href="/#products"
            className="mt-4 inline-block rounded-xl bg-[#050E26] px-6 py-3 text-sm font-bold text-white"
          >
            {t.cart.browseBtn}
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid gap-8 lg:grid-cols-12"
        >
          {/* Form Fields — col 7, comes second on mobile */}
          <div className="lg:col-span-7 order-last lg:order-first space-y-6">
            {formError && (
              <div className="flex items-center gap-2.5 rounded-2xl border border-[#D92027]/30 bg-[#D92027]/8 p-4 text-sm font-semibold text-[#D92027]">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* 1. Customer / Recipient Info */}
            <div className="rounded-3xl border border-[#E5EAF2] bg-white p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#050E26]">
                {lang === "ar" ? "1. بيانات المستلم" : "1. Recipient Details"}
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                    {lang === "ar" ? "الاسم الأول *" : "First Name *"}
                  </label>
                  <input
                    required
                    placeholder={lang === "ar" ? "مثال: محمد" : "First Name"}
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (fieldErrors.firstName)
                        setFieldErrors((p) => ({ ...p, firstName: undefined }));
                    }}
                    className={inputClass(fieldErrors.firstName)}
                  />
                  {fieldErrors.firstName && (
                    <p className="mt-1 text-[11px] font-bold text-[#D92027]">
                      {fieldErrors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                    {lang === "ar" ? "الاسم الأخير *" : "Last Name *"}
                  </label>
                  <input
                    required
                    placeholder={lang === "ar" ? "مثال: أحمد" : "Last Name"}
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      if (fieldErrors.lastName)
                        setFieldErrors((p) => ({ ...p, lastName: undefined }));
                    }}
                    className={inputClass(fieldErrors.lastName)}
                  />
                  {fieldErrors.lastName && (
                    <p className="mt-1 text-[11px] font-bold text-[#D92027]">
                      {fieldErrors.lastName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                    {lang === "ar"
                      ? "رقم الموبايل الأساسي (11 رقم) *"
                      : "Primary Mobile (11 Digits) *"}
                  </label>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    dir="ltr"
                    placeholder="01012345678"
                    value={phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    className={inputClass(fieldErrors.phone)}
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1 text-[11px] font-bold text-[#D92027]">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                    {lang === "ar"
                      ? "رقم موبايل إضافي / بديل (اختياري)"
                      : "Secondary Mobile (Optional)"}
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    dir="ltr"
                    placeholder="01112345678"
                    value={secondPhone}
                    onChange={(e) => handleSecondPhoneChange(e.target.value)}
                    className={inputClass(fieldErrors.secondPhone)}
                  />
                  {fieldErrors.secondPhone && (
                    <p className="mt-1 text-[11px] font-bold text-[#D92027]">
                      {fieldErrors.secondPhone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                  {lang === "ar"
                    ? "البريد الإلكتروني (اختياري)"
                    : "Email (Optional)"}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email)
                      setFieldErrors((p) => ({ ...p, email: undefined }));
                  }}
                  className={inputClass(fieldErrors.email)}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-[11px] font-bold text-[#D92027]">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            </div>

            {/* 2. Official Bosta 3-Level Address Template */}
            <div className="rounded-3xl border border-[#E5EAF2] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[#050E26]">
                  {lang === "ar"
                    ? "2. عنوان التوصيل الرسمي (بوسطة)"
                    : "2. Official Bosta Delivery Address"}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1FA44B]/10 px-3 py-1 text-xs font-bold text-[#1FA44B]">
                  <Truck className="h-3.5 w-3.5" />
                  {liveZonesLoaded
                    ? "مناطق بوسطة الرسمية • 1–3 أيام"
                    : "توصيل 1–3 أيام عمل"}
                </span>
              </div>

              {/* 3-Level Bosta Searchable Location Inputs: Governorate -> Zone -> District */}
              <div className="grid sm:grid-cols-3 gap-3.5">
                <SearchableSelect
                  label={lang === "ar" ? "المحافظة *" : "Governorate *"}
                  value={cityCode}
                  placeholder={lang === "ar" ? "اكتب اسم المحافظة..." : "Search governorate..."}
                  options={cities.map((c) => ({
                    value: c.code,
                    label: lang === "ar" ? c.nameAr : c.nameEn,
                    searchExtra: `${c.nameAr} ${c.nameEn}`,
                  }))}
                  onChange={handleCityChange}
                />

                <SearchableSelect
                  label={lang === "ar" ? "المدينة / المنطقة *" : "City / Zone *"}
                  value={selectedZone.zoneId}
                  placeholder={lang === "ar" ? "اكتب اسم المدينة أو المنطقة..." : "Search city/zone..."}
                  options={selectedCity.zones.map((z) => ({
                    value: z.zoneId,
                    label: lang === "ar" ? z.nameAr : z.nameEn,
                    searchExtra: `${z.nameAr} ${z.nameEn}`,
                  }))}
                  onChange={handleZoneChange}
                />

                <SearchableSelect
                  label={lang === "ar" ? "الحي / المنطقة الفرعية *" : "District *"}
                  value={selectedDistrict.districtId}
                  placeholder={lang === "ar" ? "اكتب اسم الحي..." : "Search district..."}
                  options={selectedZone.districts.map((d) => ({
                    value: d.districtId,
                    label: lang === "ar" ? d.nameAr : d.nameEn,
                    searchExtra: `${d.nameAr} ${d.nameEn}`,
                  }))}
                  onChange={setDistrictId}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                  {lang === "ar"
                    ? "اسم الشارع والعنوان بالتفصيل *"
                    : "Street Address (First Line) *"}
                </label>
                <input
                  required
                  placeholder={
                    lang === "ar"
                      ? "مثال: شارع عباس العقاد الرئيسي بجوار الحديقة الدولية"
                      : "Street name & full details"
                  }
                  value={streetAddress}
                  onChange={(e) => {
                    setStreetAddress(e.target.value);
                    if (fieldErrors.streetAddress)
                      setFieldErrors((p) => ({
                        ...p,
                        streetAddress: undefined,
                      }));
                  }}
                  className={inputClass(fieldErrors.streetAddress)}
                />
                {fieldErrors.streetAddress && (
                  <p className="mt-1 text-[11px] font-bold text-[#D92027]">
                    {fieldErrors.streetAddress}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                  {lang === "ar"
                    ? "علامة مميزة / وصف إضافي للوصول (اختياري)"
                    : "Landmark / Second Address Line (Optional)"}
                </label>
                <input
                  placeholder={
                    lang === "ar"
                      ? "مثال: أمام صيدلية العزبي أو بجوار مسجد..."
                      : "Near pharmacy, mosque, metro..."
                  }
                  value={secondLine}
                  onChange={(e) => setSecondLine(e.target.value)}
                  className={inputClass()}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                    {lang === "ar" ? "رقم العمارة" : "Building"}
                  </label>
                  <input
                    placeholder="12"
                    value={buildingNumber}
                    onChange={(e) => setBuildingNumber(e.target.value)}
                    className={inputClass()}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                    {lang === "ar" ? "الدور" : "Floor"}
                  </label>
                  <input
                    inputMode="numeric"
                    placeholder="3"
                    value={floor}
                    onChange={(e) =>
                      setFloor(e.target.value.replace(/\D/g, "").slice(0, 3))
                    }
                    className={inputClass()}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                    {lang === "ar" ? "الشقة" : "Apt"}
                  </label>
                  <input
                    inputMode="numeric"
                    placeholder="8"
                    value={apartment}
                    onChange={(e) =>
                      setApartment(e.target.value.replace(/\D/g, "").slice(0, 4))
                    }
                    className={inputClass()}
                  />
                </div>
              </div>

              {/* Address Type: Home vs Work */}
              <div>
                <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                  {lang === "ar" ? "نوع العنوان" : "Address Type"}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIsWorkAddress(false)}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-extrabold transition cursor-pointer ${
                      !isWorkAddress
                        ? "border-[#050E26] bg-[#050E26] text-white"
                        : "border-[#E5EAF2] bg-[#F8FAFD] text-[#55637A] hover:border-[#050E26]/40"
                    }`}
                  >
                    <Home className="h-4 w-4" />
                    <span>{lang === "ar" ? "منزل" : "Home"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsWorkAddress(true)}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-extrabold transition cursor-pointer ${
                      isWorkAddress
                        ? "border-[#050E26] bg-[#050E26] text-white"
                        : "border-[#E5EAF2] bg-[#F8FAFD] text-[#55637A] hover:border-[#050E26]/40"
                    }`}
                  >
                    <Briefcase className="h-4 w-4" />
                    <span>{lang === "ar" ? "عنوان عمل" : "Work"}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#55637A] mb-1.5">
                  {lang === "ar"
                    ? "ملاحظات للمندوب (اختياري)"
                    : "Courier Notes (Optional)"}
                </label>
                <input
                  placeholder={
                    lang === "ar"
                      ? "مثال: الاتصال قبل الوصول بربع ساعة"
                      : "Call before arrival..."
                  }
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={inputClass()}
                />
              </div>
            </div>

            {/* Cash on Delivery Only */}
            <div className="flex items-center gap-3 rounded-2xl border border-[#050E26]/20 bg-white p-4 text-[#050E26]">
              <Banknote className="h-5 w-5 text-[#1FA44B] shrink-0" />
              <p className="text-sm font-extrabold">
                {lang === "ar"
                  ? "الدفع عند الاستلام فقط"
                  : "Cash on Delivery Only"}
              </p>
            </div>
          </div>

          {/* Order Summary Sidebar — shown FIRST on mobile */}
          <div className="lg:col-span-5 order-first lg:order-last">
            <div className="sticky top-24 rounded-3xl border border-[#E5EAF2] bg-white p-5 sm:p-6 space-y-5 studio-shadow">
              <h2 className="text-lg font-extrabold text-[#050E26]">
                {lang === "ar" ? "ملخص الطلب" : "Order Summary"}
              </h2>

              <div className="space-y-3 max-h-72 overflow-y-auto">
                {cart.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 rounded-2xl bg-[#F8FAFD] p-3"
                  >
                    <div className="relative h-14 w-14 shrink-0 rounded-xl bg-white border border-[#E5EAF2]">
                      <Image
                        src={product.image}
                        alt={product.name[lang]}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-[#050E26]">
                        {product.name[lang]}
                      </p>
                      <p className="text-xs text-[#55637A]">
                        {quantity} × {product.price} {t.shop.egp}
                      </p>
                    </div>
                    <span className="text-sm font-extrabold text-[#050E26]">
                      {product.price * quantity} {t.shop.egp}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-[#E5EAF2] pt-4 text-sm">
                <div className="flex justify-between text-[#55637A]">
                  <span>{t.cart.subtotal}</span>
                  <span className="font-bold text-[#050E26]">
                    {subtotal} {t.shop.egp}
                  </span>
                </div>
                <div className="flex justify-between text-[#55637A]">
                  <span>{t.cart.shipping}</span>
                  <span
                    className={`font-bold ${
                      shippingFee === 0 ? "text-[#1FA44B]" : "text-[#050E26]"
                    }`}
                  >
                    {shippingFee === 0
                      ? lang === "ar"
                        ? "شحن مجاني"
                        : "Free"
                      : `${shippingFee} ${t.shop.egp}`}
                  </span>
                </div>
                {gifts.length > 0 && (
                  <div className="rounded-xl bg-[#1FA44B]/10 px-3 py-2 text-xs font-bold text-[#1FA44B] space-y-1">
                    <p>
                      {lang === "ar"
                        ? "هدايا ديسمبر المجانية (تُشحن مع الطلب):"
                        : "December Free Gifts:"}
                    </p>
                    {gifts.map((g) => (
                      <p key={g.sku}>
                        • {g.quantity}× {lang === "ar" ? g.nameAr : g.nameEn}
                      </p>
                    ))}
                  </div>
                )}
                <div className="flex justify-between border-t border-[#E5EAF2] pt-3 text-lg font-extrabold text-[#050E26]">
                  <span>{t.cart.total}</span>
                  <span>
                    {total} {t.shop.egp}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-[#050E26] py-4 text-sm font-extrabold text-white shadow-lg shadow-[#050E26]/20 transition hover:bg-[#1FA44B] disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? lang === "ar"
                    ? "جاري تسجيل الشحنة في بوسطة..."
                    : "Dispatching to Bosta..."
                  : lang === "ar"
                  ? `تأكيد الطلب والشحن — ${total} ج.م`
                  : `Confirm & Ship — ${total} EGP`}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
