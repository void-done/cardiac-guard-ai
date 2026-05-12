// ECG and cardiac monitoring types

export type CardiacStatus = 'normal' | 'warning' | 'critical';

export interface ECGWaveform {
  signal: number[];
  label: 'normal' | 'abnormal';
  source: string;
  features: ECGFeatures;
  cii: number;
  class_name?: string;
  class_id?: number;
}

export interface ECGFeatures {
  mean: number;
  std: number;
  n_peaks: number;
  rr_mean: number;
  rr_std: number;
  rmssd: number;
  qrs_width: number;
  energy: number;
  skewness: number;
  kurtosis: number;
  max?: number;
  min?: number;
}

export interface CIIThresholds {
  status_thresholds: {
    normal: [number, number];
    warning: [number, number];
    critical: [number, number];
  };
  normal_mean: number;
  abnormal_mean: number;
}

export interface FeatureThreshold {
  normal_mean: number;
  normal_std: number;
  abnormal_mean: number;
  abnormal_std: number;
  normal_upper: number;
  normal_lower: number;
}

export interface ECGFrontendData {
  waveforms: {
    normal: ECGWaveform[];
    abnormal: ECGWaveform[];
    mitbih_classes: Record<string, ECGWaveform[]>;
  };
  thresholds: Record<string, FeatureThreshold>;
  cii_thresholds: CIIThresholds;
  metadata: {
    n_signal_points: number;
    sampling_info: string;
    ptbdb_normal_count: number;
    ptbdb_abnormal_count: number;
    mitbih_test_count: number;
    feature_keys: string[];
    mitbih_class_names: Record<string, string>;
  };
}

export interface VitalSigns {
  heartRate: number;    // BPM
  hrv: number;          // ms (SDNN)
  rrInterval: number;   // ms
  spo2: number;         // %
  cii: number;          // 0-100
  status: CardiacStatus;
  timestamp: number;
}

export interface Alert {
  id: string;
  type: 'sos' | 'warning' | 'info';
  message: string;
  timestamp: number;
  vitals?: VitalSigns;
  location?: { lat: number; lng: number; address: string };
  resolved: boolean;
}

export interface DeviceStatus {
  connected: boolean;
  mode: 'simulated' | 'hardware';
  batteryLevel: number;
  signalQuality: number;
  lastSync: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isTyping?: boolean;
}

export interface ChatIntent {
  intent: string;
  keywords: string[];
  response: string;
  followups?: string[];
}
