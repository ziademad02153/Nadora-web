import { randomInt } from "crypto";
import {
  INITIAL_PRODUCTS,
  calculateCartItemTotal,
  calculateDecemberGifts,
  calculateShippingFee,
  EarnedGift,
} from "./products";
import type { OrderItem } from "./supabase";

// Server-side order helpers. Everything the customer pays and everything
// Bosta ships is worked out here from the product catalogue, never taken
// from the browser.

const MAX_LINES = 10;
const MAX_QTY_PER_LINE = 50;

export interface PricedOrder {
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  gifts: EarnedGift[];
}

export function priceOrderItems(rawItems: unknown): PricedOrder | null {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > MAX_LINES) {
    return null;
  }

  // Merge lines of the same product so tier pricing and gifts are counted once.
  const quantities = new Map<string, number>();
  for (const raw of rawItems) {
    const productId = (raw as { productId?: unknown })?.productId;
    const quantity = (raw as { quantity?: unknown })?.quantity;
    if (typeof productId !== "string") return null;
    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QTY_PER_LINE
    ) {
      return null;
    }
    if (!INITIAL_PRODUCTS.some((p) => p.id === productId)) return null;
    quantities.set(productId, (quantities.get(productId) || 0) + quantity);
  }

  const items: OrderItem[] = [];
  let subtotal = 0;
  for (const [productId, quantity] of quantities) {
    if (quantity > MAX_QTY_PER_LINE) return null;
    const product = INITIAL_PRODUCTS.find((p) => p.id === productId)!;
    subtotal += calculateCartItemTotal(product.id, quantity, product.price);
    items.push({
      productId: product.id,
      slug: product.slug,
      sku: product.sku,
      nameAr: product.name.ar,
      nameEn: product.name.en,
      price: product.price,
      quantity,
      image: product.image,
    });
  }

  const shippingFee = calculateShippingFee(subtotal);
  const gifts = calculateDecemberGifts(
    items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
  );

  return { items, subtotal, shippingFee, total: subtotal + shippingFee, gifts };
}

export function generateOrderNumber(): string {
  return `NDR-${randomInt(10_000_000, 100_000_000)}`;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const EMAIL_REGEX = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;

export function isValidEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_REGEX.test(value);
}

// Best-effort limiter kept in memory per server instance. It slows down
// scripted abuse; it is not a hard guarantee across all instances.
const buckets = new Map<string, number[]>();

export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    buckets.set(key, recent);
    return true;
  }
  recent.push(now);
  buckets.set(key, recent);

  if (buckets.size > 5000) {
    for (const [k, times] of buckets) {
      if (times.every((t) => now - t >= windowMs)) buckets.delete(k);
    }
  }
  return false;
}

export function clientIp(headers: Headers): string {
  return (
    headers.get("x-real-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
