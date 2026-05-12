// src/lib/ecgGenerator.ts
// PQRST Gaussian model — generates realistic ECG from BPM alone

function gaussian(x: number, mu: number, sigma: number, amp: number): number {
  return amp * Math.exp(-Math.pow(x - mu, 2) / (2 * sigma * sigma));
}

/**
 * Generate one full ECG beat as array of { time, value } points
 * @param bpm  Heart rate
 * @param samplesPerBeat  How many data points per beat (default 100)
 */
export function generateECGBeat(
  bpm: number,
  samplesPerBeat = 100
): { time: number; value: number }[] {
  const rrMs = 60000 / bpm;
  const points: { time: number; value: number }[] = [];

  for (let i = 0; i < samplesPerBeat; i++) {
    const phase = i / samplesPerBeat; // 0.0 → 1.0 within one beat

    // Each wave: gaussian(phase, center, width, amplitude)
    const p = gaussian(phase, 0.15, 0.025, 0.20);          // P wave
    const q = -gaussian(phase, 0.295, 0.008, 0.12);        // Q dip
    const r = gaussian(phase, 0.32, 0.012, 1.60);          // R spike
    const s = -gaussian(phase, 0.35, 0.009, 0.25);         // S dip
    const t = gaussian(phase, 0.60, 0.055, 0.38);          // T wave
    const baseline = 0.0;

    // Adjust waveform shape based on heart rate condition
    let value = p + q + r + s + t + baseline;

    // Tachycardia: compressed, slightly flattened T
    if (bpm > 100) value *= 0.9;
    // Bradycardia: wider, taller T
    if (bpm < 60) value = p * 1.1 + q + r + s + t * 1.15 + baseline;

    points.push({ time: (i / samplesPerBeat) * rrMs, value });
  }

  return points;
}

/**
 * Generate N seconds of continuous ECG data
 * @param bpm    Heart rate
 * @param seconds  Duration in seconds
 * @param hz     Sample rate in Hz (default 100Hz)
 */
export function generateECGStream(
  bpm: number,
  seconds = 6,
  hz = 100
): number[] {
  const totalSamples = seconds * hz;
  const samplesPerBeat = Math.round((60 / bpm) * hz);
  const beat = generateECGBeat(bpm, samplesPerBeat).map((p) => p.value);
  const output: number[] = [];

  for (let i = 0; i < totalSamples; i++) {
    output.push(beat[i % samplesPerBeat]);
  }

  return output;
}

/**
 * Get next ECG value given a running phase counter
 * Use this in your useCardiacStream hook to animate the ECG chart live
 */
export function getECGValueAtPhase(phase: number, bpm: number): number {
  const p = (phase % 1 + 1) % 1; // clamp to [0,1]
  const P = gaussian(p, 0.15, 0.025, 0.20);
  const Q = -gaussian(p, 0.295, 0.008, 0.12);
  const R = gaussian(p, 0.32, 0.012, 1.60);
  const S = -gaussian(p, 0.35, 0.009, 0.25);
  const T = gaussian(p, 0.60, 0.055, 0.38);
  let value = P + Q + R + S + T;
  if (bpm > 100) value *= 0.9;
  if (bpm < 60)  value = P * 1.1 + Q + R + S + T * 1.15;
  return value;
}