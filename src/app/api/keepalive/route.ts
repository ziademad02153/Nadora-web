import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";

// Keeps the free Supabase project active so it is not auto-paused.
// Called once a day by the Vercel cron (vercel.json) and every 6 hours by
// the GitHub Actions workflow (.github/workflows/keepalive.yml).
// Read-only: it runs real queries against the database and writes nothing.
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  if (!supabaseServer) {
    return NextResponse.json({ ok: false, configured: false }, { status: 503 });
  }

  // A normal GET read on the orders table (returns at most one id).
  const read = await supabaseServer.from("orders").select("id").limit(1);

  // A call to the tracking function, which runs a query inside Postgres.
  // The order number used here never exists, so nothing is returned.
  const rpc = await supabaseServer.rpc("track_order", { p_query: "NDR-00000000" });

  const error = read.error || rpc.error;
  if (error) {
    console.error("Supabase keepalive failed:", error.message);
    return NextResponse.json({ ok: false }, { status: 502 });
  }

  return NextResponse.json({ ok: true, at: new Date().toISOString() });
}
