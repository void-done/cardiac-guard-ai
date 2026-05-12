'use client';
import { motion } from 'framer-motion';

interface DemoModeSelectorProps {
  currentMode: string;
  onModeChange: (mode: string) => void;
  mitbihClassNames: Record<string, string>;
}

const MODES = [
  { id: 'normal', label: 'Normal', color: '#00e676', description: 'PTBDB Normal Beat' },
  { id: 'abnormal', label: 'Abnormal', color: '#ff4444', description: 'PTBDB Pathological' },
  { id: 'mitbih_0', label: 'MIT-Normal', color: '#4f8ef7', description: 'MIT-BIH Class 0' },
  { id: 'mitbih_1', label: 'SVE', color: '#f5a623', description: 'Supraventricular Ectopic' },
  { id: 'mitbih_2', label: 'VE Beat', color: '#ff6b35', description: 'Ventricular Ectopic' },
  { id: 'mitbih_3', label: 'Fusion', color: '#a855f7', description: 'Fusion Beat' },
  { id: 'mitbih_4', label: 'Unclass.', color: '#ef4444', description: 'Unclassified Beat' },
];

export function DemoModeSelector({ currentMode, onModeChange, mitbihClassNames }: DemoModeSelectorProps) {
  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-white">Demo Mode</h3>
        <span className="text-xs text-gray-500">Select ECG pattern to simulate</span>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {MODES.map(mode => {
          const isActive = currentMode === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => onModeChange(mode.id)}
              className={`relative px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
                isActive ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
              style={{
                background: isActive ? `${mode.color}22` : 'rgba(255,255,255,0.04)',
                border: `1px solid ${isActive ? mode.color : 'rgba(255,255,255,0.1)'}`,
                boxShadow: isActive ? `0 0 12px ${mode.color}33` : 'none',
              }}
              title={mode.description}
            >
              <motion.div
                layoutId={`mode-bg-${mode.id}`}
                className="absolute inset-0 rounded-xl"
              />
              <span className="relative flex items-center gap-1.5">
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: mode.color, boxShadow: isActive ? `0 0 6px ${mode.color}` : 'none' }}
                />
                {mode.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 p-2.5 rounded-lg bg-white/5 border border-white/10">
        <p className="text-xs text-gray-400">
          <span className="text-blue-400 font-medium">Active:</span>{' '}
          {MODES.find(m => m.id === currentMode)?.description || 'Unknown'} —{' '}
          <span className="text-gray-500">Real samples from PTB-XL / MIT-BIH database</span>
        </p>
      </div>
    </div>
  );
}
