import { NextRequest, NextResponse } from "next/server";
import { sendOrderEmails } from "@/lib/email";
import { supabase, isSupabaseConfigured, Order } from "@/lib/supabase";
import { createBostaDelivery, isBostaConfigured } from "@/lib/bosta";

const EGYPT_MOBILE_REGEX = /^01[0125][0-9]{8}$/;
const ORDER_NUMBER_REGEX = /^NDR-[0-9]{4,8}$/i;

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("query")?.trim();
  if (!q) {
    return NextResponse.json({ ok: false, error: "Query is required" }, { status: 400 });
  }

  // Only exact order numbers (NDR-123456) or Egyptian mobiles are looked up,
  // so wildcards or filter syntax can never match other customers' orders.
  if (!ORDER_NUMBER_REGEX.test(q) && !EGYPT_MOBILE_REGEX.test(q)) {
    return NextResponse.json({ ok: true, order: null });
  }

  if (!isSupabaseConfigured || !supabase) {
    return NextResponse.json({ ok: true, order: null });
  }

  // track_order is a database function that returns one order only on an
  // exact match, so the orders table itself needs no public read access.
  const rpcClient = supabase as unknown as {
    rpc: (
      fn: string,
      args: Record<string, unknown>
    ) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
  };
  const { data: rows, error } = await rpcClient.rpc("track_order", {
    p_query: q,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = (rows as unknown as Record<string, any>[] | null)?.[0];

  if (error || !data) {
    return NextResponse.json({ ok: true, order: null });
  }

  const mapped: Order = {
    id: data.id,
    orderNumber: data.order_number,
    createdAt: data.created_at,
    status: data.status,
    firstName: data.first_name,
    lastName: data.last_name,
    phone: data.phone,
    email: data.email || undefined,
    cityCode: data.city_code,
    cityNameAr: data.city_name_ar,
    cityNameEn: data.city_name_en,
    zone: data.zone,
    streetAddress: data.street_address,
    buildingNumber: data.building_number,
    floor: data.floor,
    apartment: data.apartment,
    notes: data.notes || undefined,
    paymentMethod: data.payment_method,
    items: data.items,
    subtotal: Number(data.subtotal),
    discount: Number(data.discount || 0),
    shippingFee: Number(data.shipping_fee || 0),
    total: Number(data.total),
    bostaTrackingNumber: data.bosta_tracking_number || undefined,
  };

  return NextResponse.json({ ok: true, order: mapped });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Order & { dryRun?: boolean };

    if (
      !body?.orderNumber ||
      !body?.firstName ||
      body.firstName.trim().length < 2 ||
      !body?.lastName ||
      body.lastName.trim().length < 2 ||
      !body?.phone ||
      !EGYPT_MOBILE_REGEX.test(body.phone.trim()) ||
      !body?.streetAddress ||
      body.streetAddress.trim().length < 4 ||
      !Array.isArray(body?.items) ||
      body.items.length === 0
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

    // Immediately dispatch order to Bosta Fulfillment warehouse
    const bostaResult = await createBostaDelivery(body, {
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
      ...body,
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
            price: it.price,
          })),
          subtotal: finalOrder.subtotal,
          shippingCost: finalOrder.shippingFee,
          total: finalOrder.total,
        });
      } catch (emailErr) {
        console.error("Order email notification failed:", emailErr);
      }
    }

    if (!body.dryRun && isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("orders").insert({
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
