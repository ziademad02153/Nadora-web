import { NextResponse } from "next/server";
import { fetchBostaInventory, isBostaConfigured } from "@/lib/bosta";

export const revalidate = 60;

export async function GET() {
  if (!isBostaConfigured()) {
    return NextResponse.json({ ok: false, live: false, stock: {} });
  }

  try {
    const products = await fetchBostaInventory();
    const stock: Record<string, { inStock: boolean; availableQuantity: number }> = {};
    for (const p of products) {
      if (p.skuCode) {
        stock[p.skuCode] = {
          inStock: p.availableQuantity > 0,
          availableQuantity: p.availableQuantity,
        };
      }
    }
    return NextResponse.json({ ok: true, live: true, stock });
  } catch {
    return NextResponse.json({ ok: false, live: false, stock: {} }, { status: 502 });
  }
}
