'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Info, AlertCircle, X } from 'lucide-react';
import type { Alert } from '@/types/ecg';
import { formatDistanceToNow } from 'date-fns';

interface AlertsPanelProps {
  alerts: Alert[];
}

const ALERT_STYLE = {
  sos: { icon: AlertCircle, color: '#ff4444', bg: 'rgba(255,68,68,0.1)', border: 'rgba(255,68,68,0.3)', label: 'SOS' },
  warning: { icon: AlertTriangle, color: '#f5a623', bg: 'rgba(245,166,35,0.1)', border: 'rgba(245,166,35,0.3)', label: 'Warning' },
  info: { icon: Info, color: '#4f8ef7', bg: 'rgba(79,142,247,0.1)', border: 'rgba(79,142,247,0.3)', label: 'Info' },
};

export function AlertsPanel({ alerts }: AlertsPanelProps) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <h3 className="font-semibold text-white text-sm">Recent Alerts</h3>
        {alerts.length > 0 && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
            {alerts.length}
          </span>
        )}
      </div>

      <div className="p-4 space-y-2 max-h-60 overflow-y-auto">
        <AnimatePresence>
          {alerts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-2 py-8 text-gray-600"
            >
              <AlertTriangle className="w-8 h-8 opacity-30" />
              <span className="text-xs">No alerts yet</span>
            </motion.div>
          ) : (
            alerts.map((alert) => {
              const style = ALERT_STYLE[alert.type];
              const Icon = style.icon;
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  className="flex items-start gap-2.5 p-3 rounded-xl border"
                  style={{ background: style.bg, borderColor: style.border }}
                >
                  <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: style.color }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span
                        className="text-xs font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                        style={{ color: style.color, background: `${style.color}22` }}
                      >
                        {style.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">{alert.message}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {formatDistanceToNow(alert.timestamp, { addSuffix: true })}
                    </p>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
