// src/app/api/readings/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { analyzeReading } from "@/lib/anomalyDetection";
import { handleSOS, resetStreak } from "@/lib/sosAlert";
import { sseEmitter } from "@/lib/sseEmitter";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const bpm = Number(body.bpm);

    if (!bpm || isNaN(bpm) || bpm < 20 || bpm > 250) {
      return NextResponse.json({ error: "Invalid BPM" }, { status: 400 });
    }

    // 1. Anomaly detection
    const analysis = analyzeReading(bpm);

    // 2. SOS handling
    let sosResult: { sent: boolean; reason: string } = { sent: false, reason: "Not triggered" };
    if (analysis.shouldSOS) {
      sosResult = await handleSOS(analysis.triggers, bpm, analysis.score);
    } else {
      resetStreak();
    }

    // 3. Store in Supabase
    const { error: dbError } = await supabase.from("readings").insert({
      bpm,
      status: analysis.status,
      risk_score: analysis.score,
      rr_interval: analysis.rrInterval,
      hrv: analysis.hrv,
      message: analysis.message,
      sos_sent: sosResult.sent,
      created_at: new Date().toISOString(),
    });
    if (dbError) console.error("Supabase error:", dbError.message);

    // 4. Broadcast to all SSE clients (dashboard updates instantly)
    sseEmitter.broadcast({
      type: "reading",
      bpm,
      status: analysis.status,
      score: analysis.score,
      rrInterval: analysis.rrInterval,
      hrv: analysis.hrv,
      rmssd: analysis.rmssd,
      spo2: analysis.spo2,
      message: analysis.message,
      triggers: analysis.triggers,
      sosResult,
      timestamp: Date.now(),
    });

    return NextResponse.json({ success: true, analysis, sos: sosResult });
  } catch (err: any) {
    console.error("API error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Keep GET for health check
export async function GET() {
  return NextResponse.json({ status: "ok", clients: sseEmitter.count() });
}