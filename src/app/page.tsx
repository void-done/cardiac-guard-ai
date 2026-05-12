'use client';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Heart, Activity, Shield, Zap, ChevronDown, Cpu, Wifi, AlertTriangle, ArrowRight, Database } from 'lucide-react';
import Link from 'next/link';
import { StaticECGChart } from '@/components/charts/ECGChart';
import { generateSyntheticNormalBeat } from '@/lib/ecgData';

const NORMAL_BEAT = generateSyntheticNormalBeat();

const FEATURES = [
  {
    icon: Activity, color: '#4f8ef7', title: 'Real-Time ECG/PPG',
    desc: 'Continuous waveform monitoring via MAX30102 sensor at 125Hz sampling rate'
  },
  {
    icon: Shield, color: '#a855f7', title: 'Cardiac Instability Index',
    desc: 'Proprietary CII score (0–100) computed from HRV, RR intervals, QRS width & more'
  },
  {
    icon: AlertTriangle, color: '#ff4444', title: 'Automated SOS Alerts',
    desc: 'GPS location + vitals sent to hospital, doctor & family when CII exceeds threshold'
  },
  {
    icon: Cpu, color: '#00d4ff', title: 'Edge AI Processing',
    desc: 'ESP32 handles real-time signal processing and feature extraction on-device'
  },
  {
    icon: Wifi, color: '#00e676', title: 'Dual Connectivity',
    desc: 'WiFi streaming to cloud dashboard + BLE connection to smartphone app'
  },
  {
    icon: Database, color: '#f5a623', title: 'Cloud Analytics',
    desc: 'Long-term trend analysis, 30-day HRV history, cardiologist report generation'
  },
];

const STATS = [
  { value: '36,444', label: 'ECG Samples', sub: 'PTB-XL + MIT-BIH' },
  { value: '125Hz', label: 'Sampling Rate', sub: 'MAX30102 sensor' },
  { value: '7', label: 'Feature Dimensions', sub: 'CII computation' },
  { value: '~85%', label: 'Detection Accuracy', sub: 'On test dataset' },
];

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, -80]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);

  return (
    <div className="min-h-screen pt-16">
      {/* ======================== HERO ======================== */}
      <section ref={heroRef} className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-blue-400/30"
            animate={{
              y: [0, -100, 0],
              x: [0, (i % 2 === 0 ? 30 : -30), 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 4 + (i % 3) * 2,
              delay: i * 0.5,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
            style={{
              left: `${5 + (i * 4.7) % 90}%`,
              top: `${10 + (i * 7.3) % 80}%`,
            }}
          />
        ))}

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 max-w-5xl mx-auto px-6 text-center"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full glass border border-blue-500/30"
          >
            <Heart className="w-4 h-4 text-red-400" fill="currentColor" />
            <span className="text-sm font-medium text-blue-300">Final Year Project — AI Cardiac Monitoring</span>
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          </motion.div>

          {/* Main heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-display font-black mb-6 leading-tight"
          >
            <span className="text-white">Multimodal</span>{' '}
            <span className="gradient-text-cyan">AI</span>{' '}
            <span className="text-white">Cardiac</span>
            <br />
            <span className="gradient-text-amber">Instability</span>{' '}
            <span className="text-white">Detection</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto mb-8 leading-relaxed"
          >
            Real-time cardiac monitoring using ESP32 + MAX30102 wearable. Detects early signs of cardiac distress
            through HRV, RR intervals & AI-based Cardiac Instability Index — with automated SOS emergency response.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap items-center justify-center gap-4 mb-12"
          >
            <Link href="/dashboard" className="btn-primary flex items-center gap-2">
              <Activity className="w-4 h-4" />
              View Live Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/ai-detection"
              className="px-6 py-3 rounded-xl border border-white/20 text-gray-300 hover:text-white hover:border-white/40 text-sm font-semibold transition-all flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              AI Detection
            </Link>
          </motion.div>

          {/* Live ECG preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="glass-card rounded-2xl overflow-hidden max-w-3xl mx-auto border border-white/10"
          >
            <div className="flex items-center justify-between p-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
              </div>
              <span className="text-xs text-gray-500 font-mono">ecg_signal_preview — PTBDB Normal</span>
              <div className="live-badge">
                <div className="live-dot" />
                DEMO
              </div>
            </div>
            <StaticECGChart signal={NORMAL_BEAT} height={120} label="Normal Sinus Rhythm — PTB-XL Dataset" />
          </motion.div>
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-600"
        >
          <ChevronDown className="w-6 h-6" />
        </motion.div>
      </section>

      {/* ======================== STATS ======================== */}
      <section className="py-16 max-w-5xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-5 text-center"
            >
              <div className="text-3xl font-mono font-black gradient-text-cyan mb-1">{s.value}</div>
              <div className="text-sm font-semibold text-white mb-0.5">{s.label}</div>
              <div className="text-xs text-gray-500">{s.sub}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ======================== NOT A HEART ATTACK DETECTOR ======================== */}
      <section className="py-10 max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-2xl p-6 border border-amber-500/30 bg-amber-500/5"
        >
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-7 h-7 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-amber-400 text-base mb-2">
                ⚠️ Important: This is NOT a Heart Attack Detector
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                CardiacGuard AI detects <strong className="text-white">early signs of cardiac instability</strong> — 
                subtle changes in HRV, RR intervals, and signal morphology that may indicate developing cardiovascular stress.
                It is <strong className="text-red-400">NOT</strong> a diagnostic tool for acute myocardial infarction (heart attack) 
                or cardiac arrest, and should not replace clinical evaluation.
              </p>
              <p className="text-xs text-gray-500 mt-2">Think of it as a smoke detector — early warning, not a fire extinguisher.</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ======================== FEATURES ======================== */}
      <section className="py-16 max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-3">
            Core <span className="gradient-text-cyan">Capabilities</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto text-sm">
            Built on real ECG datasets with medically-grounded feature engineering
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className="glass-card rounded-2xl p-6 group"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                  style={{ background: `${f.color}22`, border: `1px solid ${f.color}44` }}
                >
                  <Icon className="w-6 h-6" style={{ color: f.color }} />
                </div>
                <h3 className="font-semibold text-white text-base mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ======================== HARDWARE PREVIEW ======================== */}
      <section className="py-16 max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-2xl p-8"
        >
          <div className="text-center mb-8">
            <h2 className="text-2xl font-display font-bold text-white mb-2">
              Hardware <span className="gradient-text-cyan">Components</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {[
              { name: 'MAX30102', role: 'PPG + SpO2', color: '#ff4444', icon: '❤️' },
              { name: 'ESP32', role: 'MCU + WiFi/BLE', color: '#4f8ef7', icon: '🧠' },
              { name: 'MPU6050', role: 'Accelerometer', color: '#a855f7', icon: '📐' },
              { name: 'TP4056', role: 'Battery Charger', color: '#00e676', icon: '🔋' },
              { name: 'LiPo 500mAh', role: '3.7V Battery', color: '#f5a623', icon: '⚡' },
            ].map((hw, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center p-4 rounded-xl border transition-all hover:scale-105"
                style={{ background: `${hw.color}11`, borderColor: `${hw.color}33` }}
              >
                <span className="text-2xl mb-2">{hw.icon}</span>
                <span className="text-xs font-bold text-white text-center">{hw.name}</span>
                <span className="text-xs text-gray-500 text-center mt-0.5">{hw.role}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ======================== CTA ======================== */}
      <section className="py-16 max-w-4xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-3xl p-10 gradient-border"
        >
          <h2 className="text-3xl font-display font-bold text-white mb-4">
            Ready to explore the <span className="gradient-text-cyan">Live Dashboard</span>?
          </h2>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">
            Switch between Normal and Abnormal ECG patterns from real PTB-XL and MIT-BIH datasets.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/dashboard" className="btn-primary flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Open Dashboard
            </Link>
            <Link href="/chatbot"
              className="px-6 py-3 rounded-xl border border-white/20 text-gray-300 hover:text-white hover:border-blue-500/40 text-sm font-semibold transition-all">
              Talk to AI Assistant
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
