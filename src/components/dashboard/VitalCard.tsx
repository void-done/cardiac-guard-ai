'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { ReactNode } from 'react';
import type { CardiacStatus } from '@/types/ecg';

interface VitalCardProps {
  icon: ReactNode;
  iconColor: string;
  label: string;
  value: string | number;
  unit?: string;
  status?: CardiacStatus;
  delta?: string;
  className?: string;
  description?: string;
}

const STATUS_STYLE: Record<CardiacStatus, string> = {
  normal: '',
  warning: 'border-amber-500/40',
  critical: 'border-red-500/40 shadow-[0_0_20px_rgba(255,68,68,0.2)]',
};

export function VitalCard({
  icon, iconColor, label, value, unit, status,
  delta, className = '', description
}: VitalCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`glass-card rounded-2xl p-5 relative overflow-hidden ${status ? STATUS_STYLE[status] : ''} ${className}`}
    >
      {/* Background gradient blob */}
      <div
        className="absolute -top-6 -right-6 w-20 h-20 rounded-full blur-2xl opacity-20"
        style={{ background: iconColor }}
      />

      {/* Header row */}
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${iconColor}22`, border: `1px solid ${iconColor}44` }}
        >
          <span style={{ color: iconColor }}>{icon}</span>
        </div>
        <div className="live-badge">
          <div className="live-dot" />
          LIVE
        </div>
      </div>

      {/* Value */}
      <div className="flex items-baseline gap-1.5 mb-1">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={String(value)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="text-3xl font-mono font-bold text-white tabular-nums"
          >
            {value}
          </motion.span>
        </AnimatePresence>
        {unit && <span className="text-sm text-gray-400 font-medium">{unit}</span>}
      </div>

      {/* Label */}
      <p className="text-xs text-gray-400 font-medium">{label}</p>

      {/* Description */}
      {description && (
        <p className="text-xs text-gray-600 mt-1">{description}</p>
      )}

      {/* Delta indicator */}
      {delta && (
        <div className={`absolute bottom-3 right-4 text-xs font-medium ${
          delta.startsWith('+') ? 'text-green-400' : 'text-red-400'
        }`}>
          {delta}
        </div>
      )}
    </motion.div>
  );
}
