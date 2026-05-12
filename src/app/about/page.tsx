'use client';
import { motion } from 'framer-motion';
import { Heart, Target, AlertTriangle, Users, BookOpen, Cpu, Activity } from 'lucide-react';
import { StaticECGChart } from '@/components/charts/ECGChart';
import { generateSyntheticNormalBeat, generateSyntheticAbnormalBeat } from '@/lib/ecgData';

const NORMAL = generateSyntheticNormalBeat();
const ABNORMAL = generateSyntheticAbnormalBeat();

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          About <span className="gradient-text-amber">This Project</span>
        </h1>
        <p className="text-gray-400 max-w-2xl">
          A final-year engineering project on multimodal AI-based early cardiac instability detection using wearable sensors.
        </p>
      </motion.div>

      {/* Project Summary */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="glass-card rounded-2xl p-8 mb-8">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
            <Heart className="w-6 h-6 text-red-400" fill="currentColor" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white mb-2">Project Summary</h2>
            <p className="text-gray-300 text-sm leading-relaxed">
              This system continuously monitors cardiac signals from a custom ESP32-based wristband device equipped with 
              a MAX30102 PPG sensor and MPU6050 accelerometer. The raw signals are processed to compute Heart Rate (HR), 
              Heart Rate Variability (HRV), RR Intervals, and Heart Rate Recovery (HRR). An AI engine computes the 
              <strong className="text-blue-400"> Cardiac Instability Index (CII)</strong> — a composite score 
              representing the risk of early cardiac distress — and triggers SOS alerts with live GPS location when 
              the CII exceeds critical thresholds.
            </p>
          </div>
        </div>

        {/* ECG comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div>
            <p className="text-xs text-green-400 font-medium mb-2 flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-400" /> Normal Sinus Rhythm
            </p>
            <StaticECGChart signal={NORMAL} height={120} status="normal" />
          </div>
          <div>
            <p className="text-xs text-red-400 font-medium mb-2 flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-400" /> Abnormal / Pathological Pattern
            </p>
            <StaticECGChart signal={ABNORMAL} height={120} status="critical" />
          </div>
        </div>
      </motion.div>

      {/* Objectives */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        {[
          {
            icon: Target, color: '#4f8ef7', title: 'Primary Objective',
            points: [
              'Real-time ECG/PPG signal acquisition at 125Hz',
              'Compute HRV (SDNN, RMSSD) and RR intervals',
              'Calculate Cardiac Instability Index (CII)',
              'Trigger automated SOS with GPS location',
            ]
          },
          {
            icon: AlertTriangle, color: '#f5a623', title: 'What We Detect',
            points: [
              'HRV anomalies — irregular beat timing',
              'QRS morphology changes (width, amplitude)',
              'Abnormal peak patterns (ectopic beats)',
              'Post-activity HRR deviations',
            ]
          },
          {
            icon: Users, color: '#a855f7', title: 'Target Users',
            points: [
              'Elderly individuals (high cardiac risk)',
              'Post-surgery cardiac patients',
              'Athletes requiring continuous monitoring',
              'Remote patients under telemedicine care',
            ]
          },
          {
            icon: BookOpen, color: '#00e676', title: 'Research Scope',
            points: [
              'PTB-XL & MIT-BIH public ECG datasets',
              '36,444 total ECG beat samples analyzed',
              'Feature engineering for CII computation',
              'Threshold derivation from real clinical data',
            ]
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div key={i}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${card.color}22`, border: `1px solid ${card.color}44` }}>
                  <Icon className="w-5 h-5" style={{ color: card.color }} />
                </div>
                <h3 className="font-semibold text-white text-sm">{card.title}</h3>
              </div>
              <ul className="space-y-2">
                {card.points.map((p, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm text-gray-300">
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: card.color }} />
                    {p}
                  </li>
                ))}
              </ul>
            </motion.div>
          );
        })}
      </div>

      {/* Important disclaimer */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="glass-card rounded-2xl p-6 border border-amber-500/30 bg-amber-500/5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-amber-400 mb-2">Clinical Disclaimer</h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              <strong className="text-white">CardiacGuard AI is NOT a heart attack detector or clinical diagnostic device.</strong> It detects early signs of cardiac instability — 
              patterns that deviate from the individual's normal baseline. All alerts should be verified by a qualified 
              medical professional. This system is intended for research and early-warning purposes only, not for 
              clinical diagnosis or treatment decisions.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
