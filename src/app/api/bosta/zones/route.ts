import { NextResponse } from "next/server";
import { fetchBostaZones, isBostaConfigured } from "@/lib/bosta";

export async function GET() {
  if (!isBostaConfigured()) {
    return NextResponse.json({ ok: false, live: false, cities: [] });
  }

  try {
    const cities = await fetchBostaZones();
    return NextResponse.json({ ok: true, live: true, cities });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        live: false,
        cities: [],
        error: err instanceof Error ? err.message : "Failed to load Bosta zones",
      },
      { status: 502 }
    );
  }
}
