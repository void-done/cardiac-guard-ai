'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, Activity, BarChart3, Layers } from 'lucide-react';
import { StaticECGChart } from '@/components/charts/ECGChart';
import { CIIGauge } from '@/components/dashboard/CIIGauge';
import { loadECGData, computeCII, getCIIStatus } from '@/lib/ecgData';
import type { ECGFrontendData, ECGWaveform } from '@/types/ecg';

const FEATURE_INFO = [
  { key: 'qrs_width', label: 'QRS Width', weight: '30%', color: '#4f8ef7', desc: 'Width of QRS complex; wider = conduction abnormality', unit: 'samples' },
  { key: 'energy', label: 'Signal Energy', weight: '20%', color: '#a855f7', desc: 'Total signal power; elevated in erratic rhythms', unit: '' },
  { key: 'rr_mean', label: 'RR Mean', weight: '20%', color: '#00d4ff', desc: 'Mean R-R interval; reflects heart rate timing', unit: 'samples' },
  { key: 'n_peaks', label: 'Peak Count', weight: '15%', color: '#f5a623', desc: 'Number of beats per segment; extra beats = ectopics', unit: 'peaks' },
  { key: 'kurtosis', label: 'Kurtosis', weight: '10%', color: '#00e676', desc: 'Shape of waveform distribution; low = flat anomaly', unit: '' },
  { key: 'skewness', label: 'Skewness', weight: '5%', color: '#ff6b35', desc: 'Asymmetry of the waveform; deviates in pathology', unit: '' },
];

const CLASS_INFO: Record<string, { label: string; color: string; desc: string }> = {
  '0': { label: 'Normal Beat', color: '#00e676', desc: 'Normal sinus rhythm' },
  '1': { label: 'SVE Beat', color: '#f5a623', desc: 'Supraventricular ectopic — premature beat above ventricles' },
  '2': { label: 'VE Beat', color: '#ff6b35', desc: 'Ventricular ectopic — wide QRS, premature from ventricle' },
  '3': { label: 'Fusion Beat', color: '#a855f7', desc: 'Fusion of normal + ectopic beat' },
  '4': { label: 'Unclassified', color: '#ff4444', desc: 'Ambiguous morphology, flagged for review' },
};

export default function AIDetectionPage() {
  const [ecgData, setEcgData] = useState<ECGFrontendData | null>(null);
  const [selectedClass, setSelectedClass] = useState('0');
  const [selectedWaveIdx, setSelectedWaveIdx] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadECGData().then(d => { setEcgData(d); setIsLoading(false); });
  }, []);

  const getWaveform = (): ECGWaveform | null => {
    if (!ecgData) return null;
    if (selectedClass === 'normal') return ecgData.waveforms.normal[selectedWaveIdx] || null;
    if (selectedClass === 'abnormal') return ecgData.waveforms.abnormal[selectedWaveIdx] || null;
    const cls = ecgData.waveforms.mitbih_classes[selectedClass];
    return cls?.[selectedWaveIdx] || null;
  };

  const waveform = getWaveform();
  const cii = waveform?.cii ?? 0;
  const status = getCIIStatus(cii);

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          AI <span className="gradient-text-purple">Detection</span> Explained
        </h1>
        <p className="text-gray-400">Interactive visualization of how the Cardiac Instability Index is computed</p>
      </motion.div>

      {/* Class selector */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card rounded-2xl p-5 mb-6">
        <p className="text-xs text-gray-400 mb-3 font-medium uppercase tracking-wider">Select ECG Class (MIT-BIH + PTB-XL)</p>
        <div className="flex flex-wrap gap-2">
          {['normal', 'abnormal', '0', '1', '2', '3', '4'].map(cls => {
            const info = cls === 'normal' ? { label: 'PTB Normal', color: '#00e676' }
              : cls === 'abnormal' ? { label: 'PTB Abnormal', color: '#ff4444' }
              : CLASS_INFO[cls];
            const isActive = selectedClass === cls;
            return (
              <button key={cls}
                onClick={() => { setSelectedClass(cls); setSelectedWaveIdx(0); }}
                className="px-3 py-2 rounded-xl text-xs font-medium transition-all"
                style={{
                  background: isActive ? `${info.color}22` : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isActive ? info.color : 'rgba(255,255,255,0.1)'}`,
                  color: isActive ? info.color : '#9ca3af',
                  boxShadow: isActive ? `0 0 12px ${info.color}33` : 'none'
                }}
              >
                {info.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: ECG + Features */}
          <div className="lg:col-span-2 space-y-5">
            {/* ECG waveform */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="glass-card rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-400" />
                  <span className="text-sm font-semibold text-white">
                    {selectedClass in CLASS_INFO ? CLASS_INFO[selectedClass].label : selectedClass === 'normal' ? 'PTB Normal' : 'PTB Abnormal'} ECG
                  </span>
                </div>
                {waveform && (
                  <span className="text-xs text-gray-500">{waveform.source}</span>
                )}
              </div>
              {waveform && (
                <div className="p-4">
                  <StaticECGChart signal={waveform.signal} status={status} height={160}
                    label={`${waveform.label.toUpperCase()} — CII: ${cii}`} />
                </div>
              )}

              {/* Sample selector */}
              {waveform && (
                <div className="px-4 pb-4 flex gap-2">
                  {[0, 1, 2].map(idx => (
                    <button key={idx}
                      onClick={() => setSelectedWaveIdx(idx)}
                      className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                        selectedWaveIdx === idx
                          ? 'bg-blue-500/30 border border-blue-500/50 text-blue-400'
                          : 'bg-white/5 border border-white/10 text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      Sample {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Feature breakdown */}
            {waveform && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-5">
                  <BarChart3 className="w-4 h-4 text-purple-400" />
                  <h3 className="text-sm font-semibold text-white">Feature Analysis (CII Components)</h3>
                </div>
                <div className="space-y-4">
                  {FEATURE_INFO.map((feat) => {
                    const val = (waveform.features as unknown as Record<string, number>)[feat.key] || 0;
                    const maxVal = feat.key === 'qrs_width' ? 60 : feat.key === 'energy' ? 40 : feat.key === 'rr_mean' ? 100 : 20;
                    const pct = Math.min(100, (val / maxVal) * 100);
                    return (
                      <div key={feat.key}>
                        <div className="flex items-center justify-between mb-1.5">
                          <div>
                            <span className="text-xs font-medium text-white">{feat.label}</span>
                            <span className="text-xs text-gray-600 ml-2">({feat.desc})</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-white">{typeof val === 'number' ? val.toFixed(2) : '--'}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: `${feat.color}22`, color: feat.color }}>
                              {feat.weight}
                            </span>
                          </div>
                        </div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{ background: feat.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right: CII + class info */}
          <div className="space-y-5">
            {/* CII Gauge */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
              className="glass-card rounded-2xl p-5 flex flex-col items-center">
              <h3 className="text-sm font-semibold text-white mb-4 self-start">Cardiac Instability Index</h3>
              <CIIGauge value={cii} status={status} size={160} />
              <div className="mt-4 p-3 rounded-xl w-full border"
                style={{ background: status === 'normal' ? '#00e67611' : status === 'warning' ? '#f5a62311' : '#ff444411',
                  borderColor: status === 'normal' ? '#00e67640' : status === 'warning' ? '#f5a62340' : '#ff444440' }}>
                <p className="text-xs text-gray-400 mb-1">Formula:</p>
                <p className="text-xs font-mono text-green-400">CII = Σ(wᵢ × norm(|xᵢ - μᵢ| / σᵢ)) × 100</p>
              </div>
            </motion.div>

            {/* Class description */}
            {selectedClass in CLASS_INFO && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
                className="glass-card rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-white mb-3">Beat Classification</h3>
                <div className="p-3 rounded-xl border"
                  style={{ background: `${CLASS_INFO[selectedClass].color}11`, borderColor: `${CLASS_INFO[selectedClass].color}40` }}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: CLASS_INFO[selectedClass].color }} />
                    <span className="text-sm font-bold" style={{ color: CLASS_INFO[selectedClass].color }}>
                      {CLASS_INFO[selectedClass].label}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300">{CLASS_INFO[selectedClass].desc}</p>
                </div>
              </motion.div>
            )}

            {/* Dataset info */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}
              className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Layers className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">Dataset Statistics</h3>
              </div>
              <div className="space-y-2">
                {ecgData && [
                  { label: 'PTB-XL Normal', value: ecgData.metadata.ptbdb_normal_count.toLocaleString(), color: '#00e676' },
                  { label: 'PTB-XL Abnormal', value: ecgData.metadata.ptbdb_abnormal_count.toLocaleString(), color: '#ff4444' },
                  { label: 'MIT-BIH Test', value: ecgData.metadata.mitbih_test_count.toLocaleString(), color: '#4f8ef7' },
                  { label: 'Signal Points', value: `${ecgData.metadata.n_signal_points}`, color: '#f5a623' },
                ].map((s, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">{s.label}</span>
                    <span className="font-mono font-bold" style={{ color: s.color }}>{s.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
}
