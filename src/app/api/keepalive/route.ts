import { NextRequest, NextResponse } from "next/server";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

// Called by a Vercel cron (see vercel.json) every 3 days so the free
// Supabase project keeps seeing activity and is not auto-paused.
// Read-only: a HEAD count request that returns no rows and writes nothing.
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  if (!isSupabaseConfigured || !supabase) {
    return NextResponse.json({ ok: false, configured: false }, { status: 503 });
  }

  const { error } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true });

  if (error) {
    console.error("Supabase keepalive failed:", error.message);
    return NextResponse.json({ ok: false }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
