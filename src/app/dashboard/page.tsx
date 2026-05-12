'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Heart, Timer, Droplets,
  Wifi, WifiOff, Radio
} from 'lucide-react';
import { useCardiacStream } from '@/hooks/useCardiacStream';
import { ECGChart }  from '@/components/charts/ECGChart';
import { CIIGauge } from '@/components/dashboard/CIIGauge';
import { VitalCard } from '@/components/dashboard/VitalCard';
import { SOSPanel }  from '@/components/dashboard/SOSPanel';

function getStatusColor(s: string) {
  if (s === 'critical') return '#ef4444';
  if (s === 'warning')  return '#f59e0b';
  return '#22c55e';
}

type AlertEntry = {
  id: string;
  type: 'info' | 'warning' | 'critical';
  message: string;
  timestamp: number;
};

export default function DashboardPage() {
  const {
    reading, liveSignal, connected, sosAlert,
    bpm, status, score, rrInterval, hrv, rmssd, spo2, message,
  } = useCardiacStream();

  const [isLive, setIsLive] = useState(true);
  const [alerts, setAlerts] = useState<AlertEntry[]>([]);

  const addAlert = (type: AlertEntry['type'], msg: string) => {
    setAlerts(prev => [
      {
        id: `${Date.now()}-${Math.random()}`,
        type,
        message: msg,
        timestamp: Date.now(),
      },
      ...prev.slice(0, 19),
    ]);
  };

  // vitals object shaped for SOSPanel
  const vitals = reading ? ({
    heartRate:  bpm,
    cii:        score,
    hrv:        hrv,
    rrInterval: rrInterval,
    spo2:       undefined as unknown as number,
    status,
    message,
  } as any) : null;

  // Feature snapshot derived from real BPM
  const currentWaveform = reading ? {
    source: 'ESP32 Pulse Sensor',
    features: {
      qrs_width: rrInterval > 0 ? parseFloat((rrInterval * 0.08).toFixed(1)) : 0,
      energy:    parseFloat((score / 10).toFixed(1)),
      rr_mean:   rrInterval,
      rmssd:     rmssd,
    },
  } : null;

  // Auto-alert on status change
  useEffect(() => {
    if (!reading) return;
    const last = alerts[0];
    const gap = Date.now() - (last?.timestamp ?? 0);
    if (status === 'critical' && gap > 15000) {
      addAlert('critical', `⚠️ CII ${score} — Cardiac instability detected! HR: ${bpm} BPM`);
    } else if (status === 'warning' && gap > 30000) {
      addAlert('warning', `⚡ Elevated risk — CII ${score}. HR: ${bpm} BPM`);
    }
  }, [reading?.timestamp]);

  // SOS → also log to alerts
  useEffect(() => {
    if (sosAlert) addAlert('critical', `🚨 ${sosAlert}`);
  }, [sosAlert]);

  const statusColor = getStatusColor(status);

  return (
    <div className="min-h-screen pt-20 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold gradient-text-amber mb-1">
              Live Dashboard
            </h1>
            <p className="text-sm text-gray-400">
              Real-time cardiac monitoring and emergency response
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsLive(v => !v)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                isLive
                  ? 'bg-green-500/15 border border-green-500/40 text-green-400'
                  : 'bg-gray-500/15 border border-gray-500/30 text-gray-400'
              }`}
            >
              {isLive ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              {isLive ? 'Live' : 'Paused'}
            </button>

            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${
              connected
                ? 'bg-green-500/10 border-green-500/30'
                : 'bg-red-500/10 border-red-500/30'
            }`}>
              <Radio className={`w-3.5 h-3.5 ${
                connected ? 'text-green-400 animate-pulse' : 'text-red-400'
              }`} />
              <span className={`text-xs font-medium ${
                connected ? 'text-green-400' : 'text-red-400'
              }`}>
                {connected ? 'ESP32 Live' : 'Reconnecting…'}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── SOS Banner ── */}
      <AnimatePresence>
        {sosAlert && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            className="mb-5 flex items-center gap-3 p-4 rounded-2xl bg-red-500/20 border border-red-500/50 text-red-200"
          >
            <span className="text-3xl">🚨</span>
            <div>
              <p className="font-bold text-red-300 text-sm">SOS Alert Triggered</p>
              <p className="text-xs text-red-400 mt-0.5">{sosAlert}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 space-y-5">

          {/* ECG Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card rounded-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-400" />
                <h2 className="font-semibold text-white text-sm">ECG Signal</h2>
                <span className="text-xs text-gray-500 ml-1">(pulse_derived)</span>
              </div>
              <div className="live-badge">
                <div className={`live-dot ${!connected ? 'opacity-40' : ''}`} />
                {connected ? 'Live' : 'Waiting'}
              </div>
            </div>

            <div className="p-3">
              {!reading ? (
                <div className="h-[200px] flex flex-col items-center justify-center gap-3 text-gray-500">
                  <div className="relative w-10 h-10">
                    <div className="absolute inset-0 rounded-full border-2 border-blue-500/20 animate-ping" />
                    <div className="w-10 h-10 rounded-full border-2 border-blue-500/60 border-t-blue-400 animate-spin" />
                  </div>
                  <p className="text-sm">Waiting for ESP32 data…</p>
                  <p className="text-xs text-gray-600">
                    Make sure ESP32 is on the same WiFi as this Mac
                  </p>
                </div>
              ) : (
                <ECGChart
                  signal={liveSignal.map((value, index) => ({ x: index, y: value }))}
                  status={status}
                  height={200}
                  showGrid={true}
                  label={`Live ECG — ${bpm} BPM`}
                  animated={isLive}
                />
              )}
            </div>
          </motion.div>

          {/* Vital Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {([
              { icon: <Heart className="w-4 h-4" />,    color: '#ff6b6b', label: 'Heart Rate',  value: bpm || '--',        unit: 'BPM', delay: 0.30 },
              { icon: <Activity className="w-4 h-4" />, color: '#4f8ef7', label: 'HRV (SDNN)',  value: hrv || '--',        unit: 'ms',  delay: 0.35 },
              { icon: <Timer className="w-4 h-4" />,    color: '#f5a623', label: 'RR Interval', value: rrInterval || '--', unit: 'ms',  delay: 0.40 },
              { icon: <Droplets className="w-4 h-4" />, color: '#00e676', label: 'SpO2', value: spo2 || '--', unit: '%', delay: 0.45 },
            ] as const).map(({ icon, color, label, value, unit, delay }) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay }}
              >
                <VitalCard
                  icon={icon}
                  iconColor={color}
                  label={label}
                  value={value}
                  unit={unit}
                  status={label === 'SpO2' ? 'normal' : status}
                />
              </motion.div>
            ))}
          </div>

          {/* ── Inline Alerts Panel (replaces AlertsPanel component) ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card rounded-2xl p-4"
          >
            <h3 className="text-sm font-semibold text-white mb-3">Recent Alerts</h3>

            {alerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-gray-600">
                <svg
                  className="w-8 h-8 mb-2 opacity-30"
                  fill="none" viewBox="0 0 24 24" stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
                </svg>
                <span className="text-xs">No alerts yet</span>
              </div>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl text-xs border ${
                      alert.type === 'critical'
                        ? 'bg-red-500/10 border-red-500/25 text-red-300'
                        : alert.type === 'warning'
                        ? 'bg-amber-500/10 border-amber-500/25 text-amber-300'
                        : 'bg-blue-500/10 border-blue-500/25 text-blue-300'
                    }`}
                  >
                    <span className="text-base leading-none mt-0.5 shrink-0">
                      {alert.type === 'critical' ? '🚨' : alert.type === 'warning' ? '⚡' : 'ℹ️'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="break-words leading-relaxed">{alert.message}</p>
                      <p className="text-gray-500 mt-1">
                        {new Date(alert.timestamp).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-5">

          {/* CII Gauge */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card rounded-2xl p-5 flex flex-col items-center"
          >
            <div className="flex items-center justify-between w-full mb-3">
              <h3 className="text-sm font-semibold text-white">Cardiac Instability Index</h3>
              <div className="text-xs text-gray-500">0 – 100</div>
            </div>
            <CIIGauge value={score} status={status} size={180} />
            <div className="mt-3 w-full">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>0 Normal</span>
                <span>30 Warning</span>
                <span>50+ Critical</span>
              </div>
              <div className="flex h-1.5 rounded-full overflow-hidden gap-0.5">
                <div className="flex-1 bg-green-500/40 rounded-l-full" />
                <div className="w-12 bg-amber-500/40" />
                <div className="w-16 bg-red-500/40 rounded-r-full" />
              </div>
            </div>
          </motion.div>

          {/* Status Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card rounded-2xl p-5 border"
            style={{ borderColor: `${statusColor}40` }}
          >
            <p className="text-xs text-gray-500 mb-2">Current cardiac status</p>
            <AnimatePresence mode="wait">
              <motion.div
                key={status}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="text-3xl font-display font-bold capitalize"
                style={{ color: statusColor, textShadow: `0 0 20px ${statusColor}60` }}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </motion.div>
            </AnimatePresence>

            {currentWaveform && (
              <div className="mt-4 space-y-2 text-xs border-t border-white/10 pt-3">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'QRS Width', value: `${currentWaveform.features.qrs_width} smp` },
                    { label: 'Energy',    value: `${currentWaveform.features.energy}` },
                    { label: 'RR Mean',   value: `${currentWaveform.features.rr_mean} ms` },
                    { label: 'RMSSD',     value: `${currentWaveform.features.rmssd}` },
                  ].map((f) => (
                    <div key={f.label} className="flex flex-col">
                      <span className="text-gray-500">{f.label}</span>
                      <span className="text-white font-mono">{f.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* SOS Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <SOSPanel vitals={vitals} onAlert={addAlert as any} />
          </motion.div>
        </div>
      </div>
    </div>
  );
}