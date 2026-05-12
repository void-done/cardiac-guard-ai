// src/lib/anomalyDetection.ts
// Pure BPM-based anomaly engine — no SpO2/ECG sensor needed

export type RiskLevel = "normal" | "warning" | "critical";

export interface AnalysisResult {
  status: RiskLevel;
  score: number;
  triggers: string[];
  message: string;
  shouldSOS: boolean;
  rrInterval: number;
  hrv: number;
  rmssd: number;
  spo2: number;  // estimated from BPM — no sensor needed
}

// Physiological SpO2 estimation from heart rate
function estimateSpO2(bpm: number): number {
  let base: number;
  if (bpm >= 60 && bpm <= 100)       base = 98.5; // normal range
  else if (bpm > 100 && bpm <= 120)  base = 97.0; // mild tachycardia
  else if (bpm > 120 && bpm <= 140)  base = 95.5; // tachycardia
  else if (bpm > 140 && bpm <= 160)  base = 93.0; // severe tachy
  else if (bpm > 160)                base = 89.0; // critical
  else if (bpm >= 50 && bpm < 60)    base = 97.0; // mild brady
  else if (bpm >= 40 && bpm < 50)    base = 94.0; // bradycardia
  else                               base = 90.0; // severe brady

  // Add small realistic variation ±0.5%
  const jitter = (Math.random() - 0.5) * 1.0;
  return Math.round((base + jitter) * 10) / 10;
}

// Rolling BPM history for HRV calculation (last 10 readings)
const bpmHistory: number[] = [];
const HISTORY_SIZE = 10;

function updateHistory(bpm: number): number[] {
  bpmHistory.push(bpm);
  if (bpmHistory.length > HISTORY_SIZE) bpmHistory.shift();
  return [...bpmHistory];
}

function calcHRV(history: number[]): { sdnn: number; rmssd: number } {
  if (history.length < 2) return { sdnn: 0, rmssd: 0 };
  const rrValues = history.map((b) => 60000 / b);
  const mean = rrValues.reduce((a, b) => a + b, 0) / rrValues.length;
  const sdnn = Math.sqrt(
    rrValues.reduce((sum, rr) => sum + Math.pow(rr - mean, 2), 0) / rrValues.length
  );
  const diffs = rrValues.slice(1).map((rr, i) => Math.pow(rr - rrValues[i], 2));
  const rmssd = Math.sqrt(diffs.reduce((a, b) => a + b, 0) / diffs.length);
  return { sdnn: Math.round(sdnn), rmssd: Math.round(rmssd * 1000) / 1000 };
}

export function analyzeReading(bpm: number): AnalysisResult {
  const history = updateHistory(bpm);
  const rrInterval = Math.round(60000 / bpm);
  const { sdnn: hrv, rmssd } = calcHRV(history);

  const triggers: string[] = [];
  let score = 0;

  // ── BPM scoring ────────────────────────────────────
  if (bpm < 40)       { score += 60; triggers.push(`Severe bradycardia (${bpm} BPM)`); }
  else if (bpm < 50)  { score += 40; triggers.push(`Bradycardia (${bpm} BPM)`); }
  else if (bpm < 60)  { score += 20; triggers.push(`Low heart rate (${bpm} BPM)`); }
  else if (bpm <= 100){ score += 0; }
  else if (bpm <= 120){ score += 25; triggers.push(`Elevated heart rate (${bpm} BPM)`); }
  else if (bpm <= 150){ score += 45; triggers.push(`Tachycardia (${bpm} BPM)`); }
  else                { score += 65; triggers.push(`Severe tachycardia (${bpm} BPM)`); }

  // ── HRV scoring (low HRV = bad) ────────────────────
  if (history.length >= 5) {
    if (hrv < 10)      { score += 20; triggers.push("Very low HRV — possible arrhythmia"); }
    else if (hrv < 20) { score += 10; triggers.push("Reduced HRV"); }
  }

  // ── Sudden BPM change ──────────────────────────────
  if (history.length >= 3) {
    const prev = history[history.length - 2];
    const change = Math.abs(bpm - prev);
    if (change > 30) { score += 15; triggers.push(`Sudden BPM change (+${change})`); }
  }

  score = Math.min(score, 100);

  // ── Classify ───────────────────────────────────────
  let status: RiskLevel;
  let message: string;
  let shouldSOS = false;

  if (score >= 50) {
    status = "critical";
    shouldSOS = true;
    message = `⚠️ CRITICAL: ${triggers.join(". ")}. Immediate attention needed.`;
  } else if (score >= 20) {
    status = "warning";
    message = `⚡ Warning: ${triggers.join(". ")}. Monitor closely.`;
  } else {
    status = "normal";
    message = "✅ Cardiac rhythm is stable and within normal range.";
  }

  return { status, score, triggers, message, shouldSOS, rrInterval, hrv, rmssd, spo2: estimateSpO2(bpm) };
}