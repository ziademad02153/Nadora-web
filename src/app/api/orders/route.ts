import { NextRequest, NextResponse } from "next/server";
import { sendOrderEmails } from "@/lib/email";
import { Order } from "@/lib/supabase";
import { supabaseServer, usesServerSecretKey } from "@/lib/supabase-server";
import { createBostaDelivery, isBostaConfigured } from "@/lib/bosta";
import { calculateCartItemTotal } from "@/lib/products";
import {
  clientIp,
  generateOrderNumber,
  isRateLimited,
  isValidEmail,
  priceOrderItems,
} from "@/lib/order-security";

const EGYPT_MOBILE_REGEX = /^01[0125][0-9]{8}$/;
const ORDER_NUMBER_REGEX = /^NDR-[0-9]{4,8}$/i;
const REPEAT_ORDER_WINDOW_MS = 5 * 60 * 1000;

type OrderRow = Record<string, unknown>;

// Finds the newest order with this exact order number or phone. With the
// server secret key the table is queried directly; otherwise the
// track_order database function is used, so the public key needs no read
// access to the orders table.
async function findLatestOrder(q: string): Promise<OrderRow | null> {
  if (!supabaseServer) return null;

  if (usesServerSecretKey) {
    const column = ORDER_NUMBER_REGEX.test(q) ? "order_number" : "phone";
    const value = column === "order_number" ? q.toUpperCase() : q;
    const { data, error } = await supabaseServer
      .from("orders")
      .select("*")
      .eq(column, value)
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) {
      console.error("Order lookup failed:", error.message);
      return null;
    }
    return (data?.[0] as OrderRow) || null;
  }

  const { data, error } = await supabaseServer.rpc("track_order", { p_query: q });
  if (error) {
    console.error("Order lookup failed:", error.message);
    return null;
  }
  return ((data as OrderRow[] | null)?.[0] as OrderRow) || null;
}

// Saves the order row. With ORDERS_WRITE_TOKEN set, it goes through the
// insert_order database function, which checks the token, so the public key
// needs no direct write access to the orders table. Otherwise (server secret
// key, or the older setup) it is a direct insert.
async function saveOrderRow(row: Record<string, unknown>) {
  if (!supabaseServer) return { error: { message: "Supabase is not configured" } };
  const writeToken = process.env.ORDERS_WRITE_TOKEN;
  if (writeToken && !usesServerSecretKey) {
    const { error } = await supabaseServer.rpc("insert_order", {
      p_token: writeToken,
      p_order: row,
    });
    return { error };
  }
  const { error } = await supabaseServer.from("orders").insert(row);
  return { error };
}

const MAX_LEN: Record<string, number> = {
  firstName: 50,
  lastName: 50,
  streetAddress: 200,
  secondLine: 200,
  buildingNumber: 30,
  floor: 30,
  apartment: 30,
  notes: 300,
  cityCode: 20,
  cityNameAr: 80,
  cityNameEn: 80,
  zone: 120,
  zoneNameEn: 120,
  districtNameAr: 120,
  districtNameEn: 120,
  cityId: 64,
  districtId: 64,
  zoneId: 64,
};

function fieldTooLong(body: Record<string, unknown>): boolean {
  return Object.entries(MAX_LEN).some(([field, max]) => {
    const v = body[field];
    return v !== undefined && v !== null && (typeof v !== "string" || v.length > max);
  });
}

export async function GET(req: NextRequest) {
  if (isRateLimited(`track:${clientIp(req.headers)}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests, try again later" },
      { status: 429 }
    );
  }

  const q = req.nextUrl.searchParams.get("query")?.trim();
  if (!q) {
    return NextResponse.json({ ok: false, error: "Query is required" }, { status: 400 });
  }

  // Only exact order numbers (NDR-123456) or Egyptian mobiles are looked up,
  // so wildcards or filter syntax can never match other customers' orders.
  if (!ORDER_NUMBER_REGEX.test(q) && !EGYPT_MOBILE_REGEX.test(q)) {
    return NextResponse.json({ ok: true, order: null });
  }

  const data = await findLatestOrder(q);
  if (!data) {
    return NextResponse.json({ ok: true, order: null });
  }

  // Only what the tracking page shows: no street address, phone or email.
  const trackingNumber = (data.bosta_tracking_number as string) || undefined;
  const order = {
    orderNumber: data.order_number,
    createdAt: data.created_at,
    status: data.status,
    firstName: data.first_name,
    lastName: data.last_name,
    cityNameAr: data.city_name_ar,
    cityNameEn: data.city_name_en,
    zone: data.zone,
    total: Number(data.total),
    bostaTrackingNumber: trackingNumber,
    bostaTrackingUrl: trackingNumber
      ? `https://bosta.co/ar-eg/tracking-shipments?shipment-number=${encodeURIComponent(trackingNumber)}`
      : undefined,
  };

  return NextResponse.json({ ok: true, order });
}

export async function POST(req: NextRequest) {
  try {
    if (isRateLimited(`order:${clientIp(req.headers)}`, 8, 30 * 60 * 1000)) {
      return NextResponse.json(
        { ok: false, error: "تم إرسال طلبات كتير من نفس الجهاز، يرجى المحاولة بعد شوية أو التواصل معنا على واتساب" },
        { status: 429 }
      );
    }

    const body = (await req.json()) as Order & { dryRun?: boolean };

    if (
      !body ||
      typeof body.firstName !== "string" ||
      body.firstName.trim().length < 2 ||
      typeof body.lastName !== "string" ||
      body.lastName.trim().length < 2 ||
      typeof body.phone !== "string" ||
      !EGYPT_MOBILE_REGEX.test(body.phone.trim()) ||
      typeof body.streetAddress !== "string" ||
      body.streetAddress.trim().length < 4 ||
      typeof body.cityNameAr !== "string" ||
      typeof body.zone !== "string" ||
      fieldTooLong(body as unknown as Record<string, unknown>)
    ) {
      return NextResponse.json(
        { ok: false, error: "يرجى استكمال جميع بيانات الطلب المطلوبة بشكل صحيح" },
        { status: 400 }
      );
    }

    if (
      body.secondPhone &&
      body.secondPhone.trim().length > 0 &&
      !EGYPT_MOBILE_REGEX.test(body.secondPhone.trim())
    ) {
      return NextResponse.json(
        { ok: false, error: "رقم الموبايل الإضافي غير صحيح" },
        { status: 400 }
      );
    }

    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (email && !isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, error: "صيغة البريد الإلكتروني غير صحيحة" },
        { status: 400 }
      );
    }

    // Prices, totals and free gifts always come from the catalogue on the
    // server. The browser's numbers are only compared, never used.
    const priced = priceOrderItems(body.items);
    if (!priced) {
      return NextResponse.json(
        { ok: false, error: "يرجى استكمال جميع بيانات الطلب المطلوبة بشكل صحيح" },
        { status: 400 }
      );
    }
    if (typeof body.total === "number" && body.total !== priced.total) {
      return NextResponse.json(
        {
          ok: false,
          error: "الأسعار اتحدثت، يرجى تحديث الصفحة ومراجعة السلة قبل تأكيد الطلب",
        },
        { status: 409 }
      );
    }

    const phone = body.phone.trim();
    if (!body.dryRun) {
      const previous = await findLatestOrder(phone);
      const previousAt = previous?.created_at
        ? new Date(String(previous.created_at)).getTime()
        : 0;
      if (previousAt && Date.now() - previousAt < REPEAT_ORDER_WINDOW_MS) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "تم تسجيل طلب لنفس رقم الموبايل من دقايق. لو محتاج تعديل، تواصل معنا على واتساب 01515142920",
          },
          { status: 429 }
        );
      }
    }

    const order: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: generateOrderNumber(),
      createdAt: new Date().toISOString(),
      status: "pending",
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      phone,
      secondPhone: body.secondPhone?.trim() || undefined,
      email: email || undefined,
      cityCode: body.cityCode ?? "",
      cityId: body.cityId,
      cityNameAr: body.cityNameAr,
      cityNameEn: body.cityNameEn ?? "",
      zoneId: body.zoneId,
      zone: body.zone,
      zoneNameEn: body.zoneNameEn,
      districtId: body.districtId,
      districtNameAr: body.districtNameAr,
      districtNameEn: body.districtNameEn,
      streetAddress: body.streetAddress.trim(),
      secondLine: body.secondLine?.trim() || undefined,
      buildingNumber: body.buildingNumber ?? "",
      floor: body.floor ?? "",
      apartment: body.apartment ?? "",
      isWorkAddress: Boolean(body.isWorkAddress),
      notes: body.notes?.trim() || undefined,
      paymentMethod: "cod",
      items: priced.items,
      subtotal: priced.subtotal,
      discount: 0,
      shippingFee: priced.shippingFee,
      total: priced.total,
      gifts: priced.gifts.length > 0 ? priced.gifts : undefined,
    };

    // Immediately dispatch order to Bosta Fulfillment warehouse
    const bostaResult = await createBostaDelivery(order, {
      dryRun: Boolean(body.dryRun),
    });

    if (!bostaResult.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            bostaResult.error ||
            "تعذر تسجيل الشحنة في بوسطة حالياً، يرجى مراجعة العنوان والمحاولة مرة أخرى",
        },
        { status: 422 }
      );
    }

    const finalOrder: Order = {
      ...order,
      status: "shipped_bosta",
      bostaOrderId: bostaResult.bostaId,
      bostaTrackingNumber: bostaResult.trackingNumber,
      bostaTrackingUrl: bostaResult.trackingUrl,
    };

    if (!body.dryRun) {
      try {
        await sendOrderEmails({
          orderNumber: finalOrder.orderNumber,
          trackingNumber: finalOrder.bostaTrackingNumber,
          customerName: `${finalOrder.firstName} ${finalOrder.lastName}`.trim(),
          phone: finalOrder.phone,
          email: finalOrder.email,
          city: finalOrder.cityNameAr,
          zone: finalOrder.zone,
          address: [
            finalOrder.streetAddress,
            finalOrder.buildingNumber ? `عمارة ${finalOrder.buildingNumber}` : "",
            finalOrder.floor ? `دور ${finalOrder.floor}` : "",
            finalOrder.apartment ? `شقة ${finalOrder.apartment}` : "",
          ]
            .filter(Boolean)
            .join("، "),
          items: finalOrder.items.map((it) => ({
            name: it.nameAr,
            quantity: it.quantity,
            lineTotal: calculateCartItemTotal(it.productId, it.quantity, it.price),
          })),
          freeGifts: (finalOrder.gifts || []).map((g) => ({
            name: g.nameAr,
            quantity: g.quantity,
          })),
          subtotal: finalOrder.subtotal,
          shippingCost: finalOrder.shippingFee,
          total: finalOrder.total,
        });
      } catch (emailErr) {
        console.error("Order email notification failed:", emailErr);
      }
    }

    if (!body.dryRun && supabaseServer) {
      const { error } = await saveOrderRow({
        order_number: finalOrder.orderNumber,
        status: finalOrder.status,
        first_name: finalOrder.firstName,
        last_name: finalOrder.lastName,
        phone: finalOrder.phone,
        email: finalOrder.email || null,
        city_code: finalOrder.cityCode,
        city_name_ar: finalOrder.cityNameAr,
        city_name_en: finalOrder.cityNameEn,
        zone: finalOrder.zone,
        street_address: finalOrder.streetAddress,
        building_number: finalOrder.buildingNumber,
        floor: finalOrder.floor,
        apartment: finalOrder.apartment,
        notes: finalOrder.notes || null,
        payment_method: finalOrder.paymentMethod,
        transfer_reference: finalOrder.transferReference || null,
        items: finalOrder.items,
        subtotal: finalOrder.subtotal,
        discount: finalOrder.discount,
        coupon_code: finalOrder.couponCode || null,
        shipping_fee: finalOrder.shippingFee,
        total: finalOrder.total,
        bosta_tracking_number: finalOrder.bostaTrackingNumber || null,
      });

      if (error) {
        console.error(
          `Supabase order save failed for ${finalOrder.orderNumber}:`,
          error.message
        );
        return NextResponse.json({
          ok: true,
          mode: "bosta-live",
          supabaseWarning: error.message,
          order: finalOrder,
          bosta: bostaResult,
        });
      }

      return NextResponse.json({
        ok: true,
        mode: "supabase+bosta",
        order: finalOrder,
        bosta: bostaResult,
      });
    }

    return NextResponse.json({
      ok: true,
      mode: body.dryRun
        ? "dry-run"
        : isBostaConfigured()
        ? "bosta-live"
        : "local-simulated",
      order: finalOrder,
      bosta: bostaResult,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invalid body" },
      { status: 400 }
    );
  }
}
