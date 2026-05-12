'use client';
import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, MapPin, X, Phone, CheckCircle, Clock } from 'lucide-react';
import type { VitalSigns } from '@/types/ecg';

interface SOSPanelProps {
  vitals: VitalSigns | null;
  onAlert: (type: 'sos' | 'warning' | 'info', message: string) => void;
}

type SOSState = 'idle' | 'confirming' | 'active' | 'cancelled' | 'sent';

const FAKE_LOCATION = {
  lat: 12.9716,
  lng: 77.5946,
  address: '100 Feet Road, Indira Nagar, Bengaluru, Karnataka 560038',
  hospital: 'Manipal Hospital, HAL Airport Road, Bengaluru',
};

export function SOSPanel({ vitals, onAlert }: SOSPanelProps) {
  const [sosState, setSosState] = useState<SOSState>('idle');
  const [countdown, setCountdown] = useState(10);
  const [contacts] = useState([
    { name: 'Dr. Ravi Sharma', role: 'Cardiologist', phone: '+91 98765 43210', icon: '🏥' },
    { name: 'Priya (Family)', role: 'Emergency Contact', phone: '+91 87654 32109', icon: '👨‍👩‍👧' },
    { name: 'Apollo Hospital', role: 'Nearest Hospital', phone: '+91 80-2553 0000', icon: '🏨' },
  ]);

  const triggerSOS = useCallback(() => {
    setSosState('confirming');
    setCountdown(10);
    onAlert('warning', 'SOS confirmation required — 10 seconds to cancel');
    
    let count = 10;
    const timer = setInterval(() => {
      count--;
      setCountdown(count);
      if (count <= 0) {
        clearInterval(timer);
        setSosState('sent');
        onAlert('sos', `🆘 Emergency SOS sent! Location: ${FAKE_LOCATION.address}. Vitals: HR ${vitals?.heartRate || '--'} BPM, SpO2 ${vitals?.spo2 || '--'}%, CII ${vitals?.cii || '--'}`);
        setTimeout(() => setSosState('active'), 500);
      }
    }, 1000);
    
    return () => clearInterval(timer);
  }, [vitals, onAlert]);

  const cancelSOS = useCallback(() => {
    setSosState('cancelled');
    onAlert('info', 'SOS alert cancelled by user');
    setTimeout(() => setSosState('idle'), 2000);
  }, [onAlert]);

  const resetSOS = useCallback(() => {
    setSosState('idle');
    setCountdown(10);
  }, []);

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <h3 className="font-semibold text-white text-sm">Emergency SOS</h3>
      </div>

      <div className="p-4 space-y-4">
        <AnimatePresence mode="wait">
          {/* IDLE state */}
          {sosState === 'idle' && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <button
                onClick={triggerSOS}
                className="w-full py-4 rounded-xl font-bold text-base text-white flex items-center justify-center gap-2.5 transition-all duration-300 btn-sos"
              >
                <AlertTriangle className="w-5 h-5" />
                Trigger SOS Alert
              </button>
              <p className="text-xs text-gray-500 text-center mt-2">
                This will send your location to emergency contacts
              </p>
            </motion.div>
          )}

          {/* CONFIRMING state */}
          {sosState === 'confirming' && (
            <motion.div key="confirming"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-3"
            >
              {/* Pulsing ring */}
              <div className="relative flex items-center justify-center py-4">
                <div className="absolute w-24 h-24 rounded-full border-2 border-red-500/40 animate-ping" />
                <div className="absolute w-20 h-20 rounded-full border-2 border-red-500/60 animate-ping" style={{ animationDelay: '0.3s' }} />
                <div className="w-16 h-16 rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center">
                  <span className="text-2xl font-mono font-bold text-red-400">{countdown}</span>
                </div>
              </div>

              <p className="text-center text-sm text-amber-400 font-medium">
                ⚠️ Sending SOS in {countdown} seconds...
              </p>

              <button
                onClick={cancelSOS}
                className="w-full py-3 rounded-xl font-semibold text-sm text-white border border-white/20 hover:bg-white/10 transition-all flex items-center justify-center gap-2"
              >
                <X className="w-4 h-4" />
                Cancel Alert
              </button>
            </motion.div>
          )}

          {/* ACTIVE / SENT state */}
          {(sosState === 'active' || sosState === 'sent') && (
            <motion.div key="active"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {/* SOS active banner */}
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/15 border border-red-500/30">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400 animate-pulse flex-shrink-0" />
                <span className="text-sm font-bold text-red-400">🆘 SOS ACTIVE — Alerts Sent!</span>
              </div>

              {/* Location */}
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 space-y-2">
                <div className="flex items-center gap-2 text-xs text-blue-400 font-medium">
                  <MapPin className="w-3.5 h-3.5" />
                  Live Location Shared
                </div>
                <p className="text-xs text-gray-300">{FAKE_LOCATION.address}</p>
                {/* Google Maps iframe */}
                <div className="rounded-lg overflow-hidden mt-2" style={{ height: 120 }}>
                  <iframe
                    src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU34ew&q=${FAKE_LOCATION.lat},${FAKE_LOCATION.lng}&zoom=15`}
                    width="100%" height="120"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Emergency Location"
                  />
                </div>
              </div>

              {/* Contacts notified */}
              <div className="space-y-2">
                <p className="text-xs text-gray-400 font-medium">Contacts Notified:</p>
                {contacts.map((c, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.2 }}
                    className="flex items-center gap-2.5 p-2.5 rounded-lg bg-white/5 border border-white/10"
                  >
                    <span className="text-base">{c.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-white truncate">{c.name}</p>
                      <p className="text-xs text-gray-500">{c.role}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-xs text-green-400">Sent</span>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Vitals snapshot */}
              {vitals && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <p className="text-xs text-amber-400 font-medium mb-2">Vitals at Alert Time:</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <span className="text-gray-400">HR: <span className="text-white font-mono">{vitals.heartRate} BPM</span></span>
                    <span className="text-gray-400">SpO2: <span className="text-white font-mono">{vitals.spo2}%</span></span>
                    <span className="text-gray-400">HRV: <span className="text-white font-mono">{vitals.hrv} ms</span></span>
                    <span className="text-gray-400">CII: <span className="text-red-400 font-mono">{vitals.cii}</span></span>
                  </div>
                </div>
              )}

              <button
                onClick={resetSOS}
                className="w-full py-2.5 rounded-xl text-sm text-gray-400 border border-white/10 hover:bg-white/5 transition-all"
              >
                Reset
              </button>
            </motion.div>
          )}

          {/* CANCELLED state */}
          {sosState === 'cancelled' && (
            <motion.div key="cancelled"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-2 py-4"
            >
              <CheckCircle className="w-8 h-8 text-green-400" />
              <p className="text-sm text-green-400 font-medium">Alert Cancelled</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
