'use client';
import { motion } from 'framer-motion';
import { BookOpen, Database, TrendingUp, FlaskConical, ExternalLink } from 'lucide-react';

const REFERENCES = [
  {
    title: 'PTB Diagnostic ECG Database',
    authors: 'Bousseljot R, Kreiseler D, Schnabel A',
    year: '1995',
    journal: 'Biomedizinische Technik',
    url: 'https://physionet.org/content/ptbdb/',
    color: '#4f8ef7'
  },
  {
    title: 'MIT-BIH Arrhythmia Database',
    authors: 'Moody GB, Mark RG',
    year: '2001',
    journal: 'IEEE Engineering in Medicine and Biology',
    url: 'https://physionet.org/content/mitdb/',
    color: '#a855f7'
  },
  {
    title: 'Heart rate variability: Standards of measurement, physiological interpretation and clinical use',
    authors: 'Task Force of ESC and NASPE',
    year: '1996',
    journal: 'Circulation, 93(5)',
    url: 'https://www.ahajournals.org/doi/10.1161/01.cir.93.5.1043',
    color: '#ff4444'
  },
  {
    title: 'PhysioNet: Research Resource for Complex Physiologic Signals',
    authors: 'Goldberger AL et al.',
    year: '2000',
    journal: 'Circulation 101(23)',
    url: 'https://physionet.org',
    color: '#00d4ff'
  },
];

const METRICS_EXPLAINED = [
  {
    name: 'SDNN', full: 'Standard Deviation of NN Intervals',
    formula: 'σ(RR₁, RR₂, ... RRₙ)',
    normal: '> 50 ms',
    abnormal: '< 20 ms — high risk',
    color: '#4f8ef7',
    desc: 'Global HRV measure — represents overall heart rate variability. Low SDNN correlates with cardiac mortality risk.',
  },
  {
    name: 'RMSSD', full: 'Root Mean Square of Successive Differences',
    formula: '√(Σ(RRᵢ₊₁ - RRᵢ)² / N)',
    normal: '20–80 ms',
    abnormal: '< 15 ms — autonomic failure',
    color: '#a855f7',
    desc: 'Short-term HRV measure — reflects parasympathetic activity. Better for beat-to-beat analysis.',
  },
  {
    name: 'HRR', full: 'Heart Rate Recovery',
    formula: 'HR_peak - HR_at_1min',
    normal: '> 18 BPM drop',
    abnormal: '< 12 BPM — 4× mortality risk',
    color: '#f5a623',
    desc: 'Post-exercise HR drop speed. Slow recovery indicates autonomic dysfunction and elevated cardiac risk.',
  },
  {
    name: 'CII', full: 'Cardiac Instability Index',
    formula: 'Σ wᵢ × norm(|xᵢ - μᵢ| / σᵢ) × 100',
    normal: '0 – 30',
    abnormal: '> 50 — alert threshold',
    color: '#ff4444',
    desc: 'Proprietary composite score quantifying cardiac distress. Derived from 6 clinically-validated features.',
  },
];

export default function ResearchPage() {
  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          Research <span className="gradient-text-cyan">Foundation</span>
        </h1>
        <p className="text-gray-400">Clinical metrics, datasets and scientific references behind CardiacGuard AI</p>
      </motion.div>

      {/* Key Metrics */}
      <div className="mb-10">
        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-cyan-400" />
          Clinical Metrics Explained
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {METRICS_EXPLAINED.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-6 hover:-translate-y-1 transition-transform"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="px-3 py-1 rounded-lg font-mono font-black text-sm"
                  style={{ background: `${m.color}22`, color: m.color }}>
                  {m.name}
                </div>
                <span className="text-xs text-gray-400">{m.full}</span>
              </div>
              <p className="text-sm text-gray-300 mb-4 leading-relaxed">{m.desc}</p>

              {/* Formula */}
              <div className="p-2.5 rounded-lg bg-black/30 border border-white/10 mb-3">
                <p className="text-xs text-gray-500 mb-1">Formula:</p>
                <code className="text-xs font-mono" style={{ color: m.color }}>{m.formula}</code>
              </div>

              {/* Ranges */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded-lg bg-green-500/10 border border-green-500/20">
                  <p className="text-xs text-gray-500 mb-0.5">Normal</p>
                  <p className="text-xs font-semibold text-green-400">{m.normal}</p>
                </div>
                <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                  <p className="text-xs text-gray-500 mb-0.5">Concern</p>
                  <p className="text-xs font-semibold text-red-400">{m.abnormal}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Dataset Stats */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="glass-card rounded-2xl p-8 mb-10">
        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-400" />
          Dataset Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'PTB-XL Normal', samples: '4,046', signals: '187 pts/beat', label: 'Class 0 (Normal)', color: '#00e676', source: 'PhysioNet' },
            { name: 'PTB-XL Abnormal', samples: '10,506', signals: '187 pts/beat', label: 'Class 1 (Pathological)', color: '#ff4444', source: 'PhysioNet' },
            { name: 'MIT-BIH Test', samples: '21,892', signals: '187 pts/beat', label: '5 Beat Classes', color: '#4f8ef7', source: 'PhysioNet' },
          ].map((ds, i) => (
            <div key={i} className="p-4 rounded-xl border" style={{ background: `${ds.color}0a`, borderColor: `${ds.color}30` }}>
              <div className="font-bold text-white text-sm mb-1">{ds.name}</div>
              <div className="text-2xl font-mono font-black mb-2" style={{ color: ds.color }}>{ds.samples}</div>
              <div className="space-y-1 text-xs text-gray-400">
                <div>• {ds.signals}</div>
                <div>• {ds.label}</div>
                <div>• Source: {ds.source}</div>
                <div>• Normalized: [0, 1]</div>
              </div>
            </div>
          ))}
        </div>

        {/* Sampling info */}
        <div className="mt-6 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <p className="text-xs text-blue-400 font-medium mb-1">Signal Specifications:</p>
          <p className="text-xs text-gray-300">
            187 samples per beat segment at 125Hz sampling rate = ~1.5 seconds per beat window.
            All values normalized to [0, 1] range. Features extracted: mean, std, n_peaks, rr_mean, rr_std, rmssd, qrs_width, energy, skewness, kurtosis.
          </p>
        </div>
      </motion.div>

      {/* References */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="glass-card rounded-2xl p-8 mb-8">
        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-purple-400" />
          References
        </h2>
        <div className="space-y-4">
          {REFERENCES.map((ref, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-3 p-4 rounded-xl border hover:border-white/20 transition-all group"
              style={{ borderColor: `${ref.color}30`, background: `${ref.color}08` }}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold"
                style={{ background: `${ref.color}22`, color: ref.color }}>
                [{i + 1}]
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white mb-0.5">{ref.title}</p>
                <p className="text-xs text-gray-400">{ref.authors} — {ref.journal}, {ref.year}</p>
              </div>
              <a href={ref.url} target="_blank" rel="noopener noreferrer"
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-white/10">
                <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
              </a>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Future Scope */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="glass-card rounded-2xl p-8">
        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-green-400" />
          Future Scope
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { title: 'LSTM Time-Series Model', desc: 'Replace threshold CII with LSTM/Transformer trained on full ECG sequences', tag: 'ML Upgrade' },
            { title: 'Personalized Baseline', desc: 'Learn individual HRV norms over 7-day adaptation period for fewer false positives', tag: 'Personalization' },
            { title: '12-Lead ECG Integration', desc: 'Expand from single PPG to multi-lead clinical-grade ECG for richer features', tag: 'Hardware' },
            { title: 'Federated Learning', desc: 'Train models across multiple patients without sharing raw data (privacy-preserving)', tag: 'Privacy' },
            { title: 'Smartwatch SDK Integration', desc: 'Deploy on Apple Watch / Wear OS as a native health app extension', tag: 'Platform' },
            { title: 'Telemedicine Dashboard', desc: 'Cardiologist-facing portal with AI-generated reports and trend analysis', tag: 'Clinical' },
          ].map((scope, i) => (
            <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/20 text-green-400 flex-shrink-0 mt-0.5">
                {scope.tag}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{scope.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">{scope.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
