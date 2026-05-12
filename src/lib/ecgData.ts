/**
 * ECG Data loader and processor
 * Loads waveform data from the pre-processed JSON file
 */
import type { ECGFrontendData, ECGWaveform, VitalSigns, CardiacStatus } from '@/types/ecg';

let cachedData: ECGFrontendData | null = null;

export async function loadECGData(): Promise<ECGFrontendData> {
  if (cachedData) return cachedData;
  
  try {
    const res = await fetch('/data/ecg_frontend_data.json');
    if (!res.ok) throw new Error('Failed to load ECG data');
    cachedData = await res.json();
    return cachedData!;
  } catch (err) {
    console.error('ECG data load error:', err);
    // Return minimal fallback
    return getFallbackData();
  }
}

function getFallbackData(): ECGFrontendData {
  // Synthetic normal ECG beat (simplified)
  const normalBeat = generateSyntheticNormalBeat();
  const abnormalBeat = generateSyntheticAbnormalBeat();
  
  return {
    waveforms: {
      normal: [{ signal: normalBeat, label: 'normal', source: 'synthetic', features: {
        mean: 0.15, std: 0.16, n_peaks: 3, rr_mean: 46, rr_std: 5,
        rmssd: 0.076, qrs_width: 7.5, energy: 10.5, skewness: 2.5, kurtosis: 10.8
      }, cii: 18 }],
      abnormal: [{ signal: abnormalBeat, label: 'abnormal', source: 'synthetic', features: {
        mean: 0.18, std: 0.22, n_peaks: 5, rr_mean: 22, rr_std: 8,
        rmssd: 0.074, qrs_width: 21, energy: 15.8, skewness: 2.0, kurtosis: 8.1
      }, cii: 55 }],
      mitbih_classes: {}
    },
    thresholds: {},
    cii_thresholds: {
      status_thresholds: { normal: [0, 30], warning: [30, 50], critical: [50, 100] },
      normal_mean: 24.7,
      abnormal_mean: 33.4
    },
    metadata: {
      n_signal_points: 187,
      sampling_info: '187 samples per beat at 125Hz',
      ptbdb_normal_count: 4046,
      ptbdb_abnormal_count: 10506,
      mitbih_test_count: 21892,
      feature_keys: ['mean', 'std', 'n_peaks', 'rr_mean', 'rr_std', 'rmssd', 'qrs_width', 'energy', 'skewness', 'kurtosis'],
      mitbih_class_names: {
        '0': 'Normal Beat', '1': 'Supraventricular Ectopic Beat',
        '2': 'Ventricular Ectopic Beat', '3': 'Fusion Beat', '4': 'Unclassified Beat'
      }
    }
  };
}

// Synthetic ECG generation for demo/fallback
export function generateSyntheticNormalBeat(): number[] {
  const n = 187;
  const beat: number[] = [];
  
  for (let i = 0; i < n; i++) {
    const t = i / n;
    let v = 0.05; // baseline
    
    // P wave (0.1 - 0.2)
    if (t > 0.1 && t < 0.2) {
      const p = (t - 0.1) / 0.1;
      v += 0.15 * Math.sin(Math.PI * p);
    }
    
    // QRS complex (0.25 - 0.45)
    if (t > 0.25 && t < 0.28) { v -= 0.1 * ((t - 0.25) / 0.03); } // Q
    if (t > 0.28 && t < 0.35) {
      const r = (t - 0.28) / 0.07;
      v += Math.sin(Math.PI * r);  // R peak
    }
    if (t > 0.35 && t < 0.42) { v -= 0.15 * ((0.42 - t) / 0.07); } // S
    
    // T wave (0.5 - 0.7)
    if (t > 0.5 && t < 0.7) {
      const tw = (t - 0.5) / 0.2;
      v += 0.3 * Math.sin(Math.PI * tw);
    }
    
    // Add small noise
    v += (Math.random() - 0.5) * 0.02;
    beat.push(Math.max(0, Math.min(1, v)));
  }
  return beat;
}

export function generateSyntheticAbnormalBeat(): number[] {
  const n = 187;
  const beat: number[] = [];
  
  for (let i = 0; i < n; i++) {
    const t = i / n;
    let v = 0.1; // elevated baseline
    
    // Irregular P wave
    if (t > 0.05 && t < 0.18) {
      const p = (t - 0.05) / 0.13;
      v += 0.25 * Math.sin(Math.PI * p) * (1 + 0.3 * Math.sin(10 * Math.PI * p));
    }
    
    // Wide, abnormal QRS
    if (t > 0.22 && t < 0.5) {
      const q = (t - 0.22) / 0.28;
      v += 0.8 * Math.sin(Math.PI * q) + 0.2 * Math.sin(3 * Math.PI * q);
    }
    
    // Inverted T wave
    if (t > 0.55 && t < 0.75) {
      const tw = (t - 0.55) / 0.2;
      v -= 0.2 * Math.sin(Math.PI * tw); // inverted
    }
    
    // Extra ectopic beat
    if (t > 0.8 && t < 0.9) {
      const e = (t - 0.8) / 0.1;
      v += 0.4 * Math.sin(Math.PI * e);
    }
    
    v += (Math.random() - 0.5) * 0.04;
    beat.push(Math.max(0, Math.min(1, v)));
  }
  return beat;
}

/**
 * Compute CII from feature values using threshold model
 */
export function computeCII(features: {
  qrs_width: number; energy: number; rr_mean: number;
  n_peaks: number; kurtosis: number; skewness: number;
}, thresholds: Record<string, { normal_mean: number; normal_std: number }> | null): number {
  
  const weights: Record<string, number> = {
    qrs_width: 0.30, energy: 0.20, rr_mean: 0.20,
    n_peaks: 0.15, kurtosis: 0.10, skewness: 0.05
  };
  
  // Use fallback thresholds if not loaded
  const fallbackThresholds: Record<string, { normal_mean: number; normal_std: number }> = {
    qrs_width: { normal_mean: 7.686, normal_std: 6.507 },
    energy: { normal_mean: 10.420, normal_std: 6.299 },
    rr_mean: { normal_mean: 46.225, normal_std: 32.153 },
    n_peaks: { normal_mean: 3.158, normal_std: 2.394 },
    kurtosis: { normal_mean: 10.859, normal_std: 7.323 },
    skewness: { normal_mean: 2.509, normal_std: 1.308 },
  };
  
  const t = thresholds || fallbackThresholds;
  let score = 0;
  
  for (const [feat, weight] of Object.entries(weights)) {
    const val = (features as Record<string, number>)[feat];
    if (val !== undefined && t[feat]) {
      const { normal_mean, normal_std } = t[feat];
      const deviation = Math.abs(val - normal_mean) / (normal_std + 1e-6);
      const normalized = Math.min(deviation / 3.0, 1.0);
      score += weight * normalized;
    }
  }
  
  return Math.round(Math.min(score * 100, 100) * 10) / 10;
}

/**
 * Get cardiac status from CII value
 */
export function getCIIStatus(cii: number, thresholds?: { normal: [number, number]; warning: [number, number]; critical: [number, number] }): CardiacStatus {
  const t = thresholds || { normal: [0, 30], warning: [30, 50], critical: [50, 100] };
  if (cii >= t.critical[0]) return 'critical';
  if (cii >= t.warning[0]) return 'warning';
  return 'normal';
}

/**
 * Simulate realistic vital signs based on ECG waveform
 */
export function computeVitalsFromWaveform(waveform: ECGWaveform, baseHR = 75): VitalSigns {
  const { features, cii } = waveform;
  
  // HR from RR interval proxy: samples at 125Hz
  // rr_mean is in samples; 1 sample = 8ms; rr_mean samples * 8ms = RR ms
  const rrMs = features.rr_mean > 0 ? features.rr_mean * 8 : (60000 / baseHR);
  const hr = Math.round(60000 / rrMs);
  
  // HRV: SDNN proxy from rr_std
  const hrv = Math.round(features.rr_std * 8 + 20); // Convert to ms
  
  // SpO2: inversely related to instability
  const spo2 = waveform.label === 'normal' 
    ? Math.round(96 + Math.random() * 3)
    : Math.round(92 + Math.random() * 4);
  
  const status = getCIIStatus(cii);
  
  return {
    heartRate: Math.max(40, Math.min(200, hr)),
    hrv: Math.max(5, Math.min(100, hrv)),
    rrInterval: Math.round(rrMs),
    spo2: Math.max(85, Math.min(100, spo2)),
    cii,
    status,
    timestamp: Date.now()
  };
}

/**
 * Get display color for cardiac status
 */
export function getStatusColor(status: CardiacStatus): string {
  switch (status) {
    case 'normal': return '#00e676';
    case 'warning': return '#f5a623';
    case 'critical': return '#ff4444';
  }
}

export function getStatusBg(status: CardiacStatus): string {
  switch (status) {
    case 'normal': return 'rgba(0, 230, 118, 0.1)';
    case 'warning': return 'rgba(245, 166, 35, 0.1)';
    case 'critical': return 'rgba(255, 68, 68, 0.1)';
  }
}

export function getECGColor(status: CardiacStatus): string {
  switch (status) {
    case 'normal': return '#f5a623'; // amber for normal
    case 'warning': return '#f5a623';
    case 'critical': return '#ff4444';
  }
}
