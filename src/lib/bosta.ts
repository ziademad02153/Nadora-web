import { Order } from "./supabase";
import { INITIAL_PRODUCTS, calculateDecemberGifts } from "./products";

const BOSTA_FULFILLMENT_BASE_URL = "https://api-fulfillment.bosta.co/api/v1";

const DEFAULT_COURIER_NOTE =
  "برجاء التنبيه على المندوب الحفاظ على العبوات من الخبطات او السكب وعدم الضغط عليها علشان بتسرب وشكرا";

export interface BostaDistrictItem {
  districtId: string;
  nameEn: string;
  nameAr: string;
}

export interface BostaZoneGroup {
  zoneId: string;
  nameEn: string;
  nameAr: string;
  districts: BostaDistrictItem[];
}

export interface BostaZoneDistrict {
  districtId: string;
  zoneId?: string;
  nameEn: string;
  nameAr: string;
}

export interface BostaZoneCity {
  cityId: string;
  cityCode: string;
  nameEn: string;
  nameAr: string;
  zones: BostaZoneGroup[];
  districts: BostaZoneDistrict[];
}

let cachedZones: { ts: number; cities: BostaZoneCity[] } | null = null;
const ZONES_TTL_MS = 60 * 60 * 1000; // 1 hour

export function isBostaConfigured(): boolean {
  return Boolean(process.env.BOSTA_API_KEY?.trim());
}

function getBostaHeaders(): Record<string, string> {
  const apiKey = process.env.BOSTA_API_KEY?.trim() || "";
  return {
    "Content-Type": "application/json",
    "x-api-key": apiKey,
  };
}

/**
 * Fetches and caches the 3-level official address tree (Governorate -> Zone -> District)
 * directly from Bosta Fulfillment API v1 (/zones).
 */
export async function fetchBostaZones(): Promise<BostaZoneCity[]> {
  if (cachedZones && Date.now() - cachedZones.ts < ZONES_TTL_MS) {
    return cachedZones.cities;
  }

  const apiKey = process.env.BOSTA_API_KEY?.trim();
  if (!apiKey) return [];

  const res = await fetch(`${BOSTA_FULFILLMENT_BASE_URL}/zones`, {
    headers: getBostaHeaders(),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Bosta zones request failed (${res.status})`);
  }

  const json = await res.json();
  const rawList = Array.isArray(json?.data) ? json.data : [];

  const priorityCodes = ["EG-01", "EG-25", "EG-02"]; // Cairo, Giza, Alexandria first

  const cities: BostaZoneCity[] = rawList
    .map((c: Record<string, unknown>) => {
      const rawDistricts = Array.isArray(c.districts) ? c.districts : [];
      const seenDistricts = new Set<string>();
      const districts: BostaZoneDistrict[] = [];
      const zoneMap = new Map<string, BostaZoneGroup>();

      for (const d of rawDistricts as Record<string, unknown>[]) {
        if (d.dropOffAvailability === false) continue;
        const districtId = String(d.districtId || "").trim();
        if (!districtId || seenDistricts.has(districtId)) continue;
        seenDistricts.add(districtId);

        const zoneId = String(d.zoneId || districtId).trim();
        const zoneAr = String(d.zoneOtherName || d.zoneName || "").trim();
        const zoneEn = String(d.zoneName || "").trim();
        const distAr = String(d.districtOtherName || d.districtName || zoneAr).trim();
        const distEn = String(d.districtName || zoneEn).trim();

        let zGroup = zoneMap.get(zoneId);
        if (!zGroup) {
          zGroup = {
            zoneId,
            nameAr: zoneAr || distAr,
            nameEn: zoneEn || distEn,
            districts: [],
          };
          zoneMap.set(zoneId, zGroup);
        }

        zGroup.districts.push({
          districtId,
          nameAr: distAr,
          nameEn: distEn,
        });

        const flatAr =
          zoneAr && distAr && zoneAr !== distAr ? `${zoneAr} - ${distAr}` : distAr || zoneAr;
        const flatEn =
          zoneEn && distEn && zoneEn !== distEn ? `${zoneEn} - ${distEn}` : distEn || zoneEn;

        districts.push({
          districtId,
          zoneId,
          nameAr: flatAr,
          nameEn: flatEn,
        });
      }

      const zones = Array.from(zoneMap.values())
        .map((zg) => ({
          ...zg,
          districts: zg.districts.sort((a, b) => a.nameAr.localeCompare(b.nameAr, "ar")),
        }))
        .sort((a, b) => a.nameAr.localeCompare(b.nameAr, "ar"));

      return {
        cityId: String(c.cityId || ""),
        cityCode: String(c.cityCode || ""),
        nameEn: String(c.cityName || ""),
        nameAr: String(c.cityOtherName || c.cityName || ""),
        zones,
        districts,
      };
    })
    .filter((c: BostaZoneCity) => c.cityId && c.zones.length > 0)
    .sort((a: BostaZoneCity, b: BostaZoneCity) => {
      const ia = priorityCodes.indexOf(a.cityCode);
      const ib = priorityCodes.indexOf(b.cityCode);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.nameAr.localeCompare(b.nameAr, "ar");
    });

  cachedZones = { ts: Date.now(), cities };
  return cities;
}

export interface BostaWarehouseProduct {
  skuCode: string;
  name: string;
  availableQuantity: number;
  quantityOnHand: number;
  price: number;
  hubCode?: string;
  isLowStock?: boolean;
}

/**
 * Fetches live warehouse inventory from Bosta Fulfillment API v1.
 */
export async function fetchBostaInventory(): Promise<BostaWarehouseProduct[]> {
  const apiKey = process.env.BOSTA_API_KEY?.trim();
  if (!apiKey) return [];

  const res = await fetch(`${BOSTA_FULFILLMENT_BASE_URL}/inventory/products`, {
    headers: getBostaHeaders(),
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Bosta inventory error (${res.status}): ${errBody}`);
  }

  const json = await res.json();
  const list = Array.isArray(json?.data) ? json.data : [];
  return list.map((p: Record<string, unknown>) => ({
    skuCode: String(p.skuCode || ""),
    name: String(p.name || ""),
    availableQuantity: Number(p.availableQuantity ?? 0),
    quantityOnHand: Number(p.quantityOnHand ?? 0),
    price: Number(p.price ?? 0),
    hubCode: p.hubCode ? String(p.hubCode) : undefined,
    isLowStock: Boolean(p.isLowStock),
  }));
}

function resolveItemSku(item: { productId: string; slug?: string; sku?: string }): string {
  if (item.sku) return item.sku;
  const found = INITIAL_PRODUCTS.find(
    (p) => p.id === item.productId || (item.slug && p.slug === item.slug)
  );
  if (!found?.sku) {
    throw new Error(`Missing Bosta SKU mapping for product: ${item.productId}`);
  }
  return found.sku;
}

async function resolveShippingIds(order: Order): Promise<{
  cityId?: string;
  cityName: string;
  districtId?: string;
  districtName?: string;
}> {
  if (order.cityId && order.districtId) {
    return {
      cityId: order.cityId,
      cityName: order.cityNameEn || "Cairo",
      districtId: order.districtId,
      districtName: order.districtNameEn || undefined,
    };
  }

  try {
    const zones = await fetchBostaZones();
    const norm = (s: string) => s.toLowerCase().trim();
    const city =
      zones.find(
        (c) =>
          norm(c.nameEn) === norm(order.cityNameEn || "") ||
          c.nameAr.trim() === (order.cityNameAr || "").trim() ||
          c.cityCode === order.cityCode
      ) || zones[0];

    if (!city) {
      return { cityName: order.cityNameEn || "Cairo" };
    }

    const targetDistrict = (order.districtNameAr || order.districtNameEn || order.zone || "").trim();
    const district =
      city.districts.find(
        (d) =>
          d.nameAr === targetDistrict ||
          norm(d.nameEn) === norm(targetDistrict) ||
          d.nameAr.includes(targetDistrict) ||
          targetDistrict.includes(d.nameAr)
      ) || city.districts[0];

    return {
      cityId: city.cityId,
      cityName: city.nameEn,
      districtId: district?.districtId,
      districtName: district?.nameEn,
    };
  } catch {
    return { cityName: order.cityNameEn || "Cairo" };
  }
}

/**
 * Sends a validated NadoRa order (including December free gifts) to Bosta Fulfillment API v1.
 */
export async function createBostaDelivery(
  order: Order,
  options?: { dryRun?: boolean }
): Promise<{
  success: boolean;
  trackingNumber?: string;
  trackingUrl?: string;
  bostaId?: string;
  error?: string;
}> {
  const apiKey = process.env.BOSTA_API_KEY?.trim();
  if (!apiKey) {
    const simulatedTracking = `BST-${Math.floor(10000000 + Math.random() * 89999999)}`;
    return {
      success: true,
      trackingNumber: simulatedTracking,
      bostaId: `demo-${order.orderNumber}`,
    };
  }

  if (options?.dryRun) {
    // Verify live Bosta Fulfillment API key connectivity without creating a warehouse shipment
    await fetchBostaInventory();
    return {
      success: true,
      trackingNumber: `DRYRUN-${order.orderNumber}`,
      bostaId: `dryrun-${order.orderNumber}`,
    };
  }

  try {
    // Merge purchased items + earned December free gifts by skuCode
    const skuMap = new Map<string, { skuCode: string; quantity: number; price: number }>();

    for (const item of order.items) {
      const skuCode = resolveItemSku(item);
      const existing = skuMap.get(skuCode);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        skuMap.set(skuCode, {
          skuCode,
          quantity: item.quantity,
          price: item.price,
        });
      }
    }

    const earnedGifts =
      order.gifts && order.gifts.length > 0
        ? order.gifts
        : calculateDecemberGifts(
            order.items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
          );

    for (const gift of earnedGifts) {
      const existing = skuMap.get(gift.sku);
      if (existing) {
        existing.quantity += gift.quantity;
      } else {
        const catalogProduct = INITIAL_PRODUCTS.find((p) => p.sku === gift.sku);
        skuMap.set(gift.sku, {
          skuCode: gift.sku,
          quantity: gift.quantity,
          price: catalogProduct?.price ?? 0,
        });
      }
    }

    const resolvedLoc = await resolveShippingIds(order);

    const addressParts = [
      order.zone ? order.zone : "",
      order.districtNameAr && order.districtNameAr !== order.zone ? order.districtNameAr : "",
      order.streetAddress,
      order.buildingNumber ? `عمارة ${order.buildingNumber}` : "",
      order.floor ? `الدور ${order.floor}` : "",
      order.apartment ? `شقة ${order.apartment}` : "",
    ].filter(Boolean);

    const combinedNote = order.notes?.trim()
      ? `${order.notes.trim()} | ${DEFAULT_COURIER_NOTE}`
      : DEFAULT_COURIER_NOTE;

    const payload = {
      orderNumber: order.orderNumber,
      items: Array.from(skuMap.values()),
      shippingAddress: {
        firstLine: addressParts.join(" - "),
        ...(order.secondLine?.trim() ? { secondLine: order.secondLine.trim() } : {}),
        cityName: resolvedLoc.cityName,
        ...(resolvedLoc.cityId ? { cityId: resolvedLoc.cityId } : {}),
        ...(resolvedLoc.districtId ? { districtId: resolvedLoc.districtId } : {}),
        ...(resolvedLoc.districtName ? { districtName: resolvedLoc.districtName } : {}),
        buildingNumber: order.buildingNumber,
        floor: order.floor,
        apartment: order.apartment,
        isWorkAddress: Boolean(order.isWorkAddress),
      },
      customer: {
        firstName: order.firstName,
        lastName: order.lastName || "-",
        mobile: order.phone,
        ...(order.secondPhone?.trim() ? { secondPhone: order.secondPhone.trim() } : {}),
        ...(order.email?.trim() ? { email: order.email.trim() } : {}),
      },
      shipment: {
        codAmount: order.paymentMethod === "cod" ? order.total : 0,
        allowToOpenPackage: false,
        note: combinedNote,
      },
    };

    const res = await fetch(`${BOSTA_FULFILLMENT_BASE_URL}/orders`, {
      method: "POST",
      headers: getBostaHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok || data?.success === false) {
      const errMsg = Array.isArray(data?.messages)
        ? data.messages.join("، ")
        : data?.message || "رفض نظام بوسطة إنشاء الشحنة";
      return {
        success: false,
        error: errMsg,
      };
    }

    const created = data?.data || data;
    const trackingNumber =
      created?.shipment?.trackingNumber ||
      created?.trackingNumber ||
      created?.orderNumber;

    return {
      success: true,
      trackingNumber: trackingNumber ? String(trackingNumber) : undefined,
      trackingUrl:
        created?.shipment?.trackingUrl ||
        (trackingNumber
          ? `https://bosta.co/ar-eg/tracking-shipments?shipment-number=${trackingNumber}`
          : undefined),
      bostaId: created?.id ? String(created.id) : undefined,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Network error calling Bosta Fulfillment",
    };
  }
}

export function generateBostaCsv(orders: Order[]): string {
  const headers = [
    "BusinessReference",
    "FirstName",
    "LastName",
    "Phone",
    "SecondPhone",
    "City",
    "Zone",
    "District",
    "StreetAddress",
    "Landmark_SecondLine",
    "Building",
    "Floor",
    "Apartment",
    "AddressType",
    "COD_Amount",
    "SKUs_And_Items",
    "Notes",
  ];

  const escape = (val: string | number | undefined) => {
    const str = String(val ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = orders.map((o) => [
    escape(o.orderNumber),
    escape(o.firstName),
    escape(o.lastName),
    escape(o.phone),
    escape(o.secondPhone || ""),
    escape(o.cityNameEn),
    escape(o.zone),
    escape(o.districtNameAr || o.districtNameEn || ""),
    escape(o.streetAddress),
    escape(o.secondLine || ""),
    escape(o.buildingNumber),
    escape(o.floor),
    escape(o.apartment),
    escape(o.isWorkAddress ? "Work" : "Home"),
    escape(o.paymentMethod === "cod" ? o.total : 0),
    escape(
      o.items
        .map((i) => `${i.sku || i.productId}: ${i.nameAr} (×${i.quantity})`)
        .join(" + ")
    ),
    escape(o.notes || ""),
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
