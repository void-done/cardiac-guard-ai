// src/hooks/useCardiacStream.ts
'use client';
import { useEffect, useRef, useState } from 'react';
import { generateECGStream } from '@/lib/ecgGenerator';

export type RiskLevel = 'normal' | 'warning' | 'critical';

export interface LiveReading {
  bpm: number;
  status: RiskLevel;
  score: number;
  rrInterval: number;
  hrv: number;
  rmssd: number;
  spo2: number;
  message: string;
  triggers: string[];
  sosResult?: { sent: boolean; reason: string };
  timestamp: number;
}

export function useCardiacStream() {
  const [reading, setReading]       = useState<LiveReading | null>(null);
  const [liveSignal, setLiveSignal] = useState<number[]>([]);
  const [connected, setConnected]   = useState(false);
  const [sosAlert, setSosAlert]     = useState<string | null>(null);
  const bpmRef = useRef(75);

  // Regenerate ECG waveform whenever BPM changes
  useEffect(() => {
    const bpm = reading?.bpm ?? bpmRef.current;
    bpmRef.current = bpm;
    // 6 seconds of signal at 100Hz = 600 points
    // ECGChart's built-in animator will scroll through this
    const signal = generateECGStream(bpm, 6, 100);
    setLiveSignal(signal);
  }, [reading?.bpm]);

  // SSE — connects to /api/stream, auto-reconnects on drop
  useEffect(() => {
    let es: EventSource;
    let retryTimer: ReturnType<typeof setTimeout>;

    function connect() {
      es = new EventSource('/api/stream');

      es.onopen = () => setConnected(true);

      es.onmessage = (e) => {
        const data = JSON.parse(e.data);
        if (data.type === 'connected' || data.type === 'ping') return;
        if (data.type !== 'reading') return;

        setReading({
          bpm:        data.bpm,
          status:     data.status,
          score:      data.score,
          rrInterval: data.rrInterval,
          hrv:        data.hrv,
          rmssd:      data.rmssd,
          spo2:       data.spo2 ?? 98, 
          message:    data.message,
          triggers:   data.triggers ?? [],
          sosResult:  data.sosResult,
          timestamp:  data.timestamp,
        });

        if (data.sosResult?.sent) {
          setSosAlert(`SOS sent to emergency contacts — ${data.sosResult.reason}`);
          setTimeout(() => setSosAlert(null), 15000);
        }
      };

      es.onerror = () => {
        setConnected(false);
        es.close();
        retryTimer = setTimeout(connect, 3000);
      };
    }

    connect();
    return () => { es?.close(); clearTimeout(retryTimer); };
  }, []);

  // Shorthand getters (safe defaults while waiting for hardware)
  return {
    reading,
    liveSignal,
    connected,
    sosAlert,
    bpm:        reading?.bpm        ?? 0,
    status:     reading?.status     ?? 'normal' as RiskLevel,
    score:      reading?.score      ?? 0,
    rrInterval: reading?.rrInterval ?? 0,
    hrv:        reading?.hrv        ?? 0,
    rmssd:      reading?.rmssd      ?? 0,
    spo2:       reading?.spo2       ?? 98,
    message:    reading?.message    ?? 'Waiting for ESP32 data...',
  };
}