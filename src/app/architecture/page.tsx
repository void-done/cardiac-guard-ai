'use client';
import { motion } from 'framer-motion';
import { Cpu, Wifi, Cloud, Activity, ArrowRight, AlertTriangle, Smartphone } from 'lucide-react';

const ARCH_NODES = [
  {
    id: 1, icon: '⌚', title: 'Wristband Device',
    color: '#f5a623', bg: 'rgba(245,166,35,0.1)',
    items: ['MAX30102 PPG Sensor', 'MPU6050 Accelerometer', 'ESP32 Microcontroller', 'LiPo 3.7V Battery', 'TP4056 Charger'],
    description: 'Acquires raw PPG, SpO2 and motion signals at 125Hz'
  },
  {
    id: 2, icon: '📡', title: 'Signal Processing',
    color: '#4f8ef7', bg: 'rgba(79,142,247,0.1)',
    items: ['Noise Filtering (Bandpass)', 'Peak Detection', 'Beat Segmentation', 'RR Interval Extraction', 'Feature Computation'],
    description: 'ESP32 on-device DSP cleans and segments the raw signal'
  },
  {
    id: 3, icon: '🧠', title: 'AI Engine',
    color: '#a855f7', bg: 'rgba(168,85,247,0.1)',
    items: ['HRV (SDNN, RMSSD)', 'QRS Width Analysis', 'Energy Computation', 'CII Calculation', 'Status Classification'],
    description: 'Feature-based ML computes the Cardiac Instability Index'
  },
  {
    id: 4, icon: '☁️', title: 'Cloud & Dashboard',
    color: '#00d4ff', bg: 'rgba(0,212,255,0.1)',
    items: ['WebSocket Real-time', 'MongoDB Storage', 'Next.js Dashboard', 'Historical Trends', 'Report Generation'],
    description: 'Live dashboard with long-term analytics and trend tracking'
  },
  {
    id: 5, icon: '🆘', title: 'Emergency Response',
    color: '#ff4444', bg: 'rgba(255,68,68,0.1)',
    items: ['CII > 50 Trigger', 'GPS Location Capture', 'SMS to Doctor/Family', 'Hospital Notification', 'Vitals Snapshot'],
    description: 'Automated multi-channel SOS system with 10-second cancel window'
  },
];

export default function ArchitecturePage() {
  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          System <span className="gradient-text-cyan">Architecture</span>
        </h1>
        <p className="text-gray-400">End-to-end data pipeline from wristband sensor to emergency response</p>
      </motion.div>

      {/* Pipeline visual */}
      <div className="mb-10 glass-card rounded-2xl p-8">
        <h3 className="text-sm font-semibold text-gray-400 mb-6 text-center uppercase tracking-wider">Data Flow Pipeline</h3>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 overflow-x-auto pb-2">
          {ARCH_NODES.map((node, i) => (
            <div key={node.id} className="flex items-center gap-3 flex-shrink-0">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                whileHover={{ scale: 1.05, y: -3 }}
                className="flex flex-col items-center p-5 rounded-2xl w-40 cursor-default border transition-all"
                style={{ background: node.bg, borderColor: `${node.color}40` }}
              >
                <span className="text-3xl mb-2">{node.icon}</span>
                <span className="text-xs font-bold text-white text-center leading-tight">{node.title}</span>
              </motion.div>
              {i < ARCH_NODES.length - 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 + 0.1 }}
                  className="hidden md:flex flex-col items-center"
                >
                  <ArrowRight className="w-6 h-6 text-gray-600" />
                  <span className="text-xs text-gray-600 mt-1">
                    {i === 0 ? 'WiFi/BLE' : i === 1 ? 'DSP' : i === 2 ? 'API' : 'Trigger'}
                  </span>
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Detailed node cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {ARCH_NODES.map((node, i) => (
          <motion.div
            key={node.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -6 }}
            className="glass-card rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                style={{ background: node.bg, border: `1px solid ${node.color}40` }}>
                {node.icon}
              </div>
              <div>
                <div className="text-xs font-mono" style={{ color: node.color }}>Step {node.id}</div>
                <h3 className="font-semibold text-white text-sm">{node.title}</h3>
              </div>
            </div>
            <p className="text-xs text-gray-400 mb-3 leading-relaxed">{node.description}</p>
            <ul className="space-y-1.5">
              {node.items.map((item, j) => (
                <li key={j} className="flex items-center gap-2 text-xs text-gray-300">
                  <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: node.color }} />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      {/* Connectivity diagram */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass-card rounded-2xl p-8"
      >
        <h3 className="text-base font-bold text-white mb-6 text-center">Connectivity Modes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <div className="flex items-center gap-2 mb-3">
              <Wifi className="w-5 h-5 text-blue-400" />
              <h4 className="text-sm font-semibold text-white">WiFi Mode (Home/Hospital)</h4>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              ESP32 connects directly to WiFi network and streams data via WebSocket to the cloud dashboard at ~100ms intervals.
              Full real-time ECG waveform, vitals, and CII updates. Best for stationary monitoring.
            </p>
            <div className="mt-3 font-mono text-xs text-green-400 bg-black/30 p-2 rounded-lg">
              ESP32 → WiFi AP → WebSocket → Dashboard
            </div>
          </div>
          <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <div className="flex items-center gap-2 mb-3">
              <Smartphone className="w-5 h-5 text-purple-400" />
              <h4 className="text-sm font-semibold text-white">BLE Mode (Mobile)</h4>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              ESP32 broadcasts data over Bluetooth Low Energy. Phone app receives and relays to cloud.
              Provides mobility for ambulatory monitoring. GPS location from phone.
            </p>
            <div className="mt-3 font-mono text-xs text-purple-400 bg-black/30 p-2 rounded-lg">
              ESP32 → BLE → Phone → 4G/5G → Cloud
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
