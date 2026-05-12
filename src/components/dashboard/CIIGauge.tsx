'use client';
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { CardiacStatus } from '@/types/ecg';

interface CIIGaugeProps {
  value: number;
  status: CardiacStatus;
  size?: number;
}

const STATUS_CONFIG = {
  normal: { color: '#00e676', label: 'Normal', glow: 'rgba(0,230,118,0.4)' },
  warning: { color: '#f5a623', label: 'Warning', glow: 'rgba(245,166,35,0.4)' },
  critical: { color: '#ff4444', label: 'Critical', glow: 'rgba(255,68,68,0.5)' },
};

export function CIIGauge({ value, status, size = 180 }: CIIGaugeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const config = STATUS_CONFIG[status];
  const clampedValue = Math.max(0, Math.min(100, value));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const radius = (size / 2) - 20;
    const startAngle = Math.PI * 0.75;   // 135°
    const endAngle = Math.PI * 2.25;     // 405° (270° sweep)
    const progress = (clampedValue / 100) * (endAngle - startAngle) + startAngle;

    ctx.clearRect(0, 0, size, size);

    // Background track
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Color stops for gradient arc — use segmented approach (createConicalGradient not standard)

    // Draw colored progress arc
    if (clampedValue > 0) {
      // Multi-color gradient: green → amber → red
      const segmentColors = [
        { stop: 0.3, color: '#00e676' },    // green: 0-30
        { stop: 0.5, color: '#f5a623' },    // amber: 30-50
        { stop: 1.0, color: '#ff4444' },    // red: 50-100
      ];

      const sweep = endAngle - startAngle;
      const progressRatio = clampedValue / 100;

      for (let i = 0; i < segmentColors.length; i++) {
        const segStart = i === 0 ? 0 : segmentColors[i - 1].stop;
        const segEnd = segmentColors[i].stop;

        if (progressRatio <= segStart) continue;
        const drawRatio = Math.min(progressRatio, segEnd);

        const arcStart = startAngle + segStart * sweep;
        const arcEnd = startAngle + drawRatio * sweep;

        ctx.beginPath();
        ctx.arc(cx, cy, radius, arcStart, arcEnd);
        ctx.strokeStyle = segmentColors[i].color;
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.shadowColor = config.glow;
        ctx.shadowBlur = 15;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }

    // Needle dot at end of progress
    if (clampedValue > 0) {
      const needleAngle = progress;
      const nx = cx + radius * Math.cos(needleAngle);
      const ny = cy + radius * Math.sin(needleAngle);
      
      ctx.beginPath();
      ctx.arc(nx, ny, 6, 0, Math.PI * 2);
      ctx.fillStyle = config.color;
      ctx.shadowColor = config.glow;
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Scale tick marks
    const numTicks = 10;
    for (let i = 0; i <= numTicks; i++) {
      const angle = startAngle + (i / numTicks) * (endAngle - startAngle);
      const innerR = radius - 18;
      const outerR = radius - 10;
      
      const x1 = cx + innerR * Math.cos(angle);
      const y1 = cy + innerR * Math.sin(angle);
      const x2 = cx + outerR * Math.cos(angle);
      const y2 = cy + outerR * Math.sin(angle);
      
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

  }, [clampedValue, status, size, config]);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        className="absolute inset-0"
      />
      {/* Center display */}
      <div className="relative flex flex-col items-center z-10">
        <motion.div
          key={clampedValue}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          <div
            className="text-4xl font-display font-bold tabular-nums"
            style={{ color: config.color, textShadow: `0 0 20px ${config.glow}` }}
          >
            {Math.round(clampedValue)}
          </div>
          <div className="text-sm text-center mt-0.5" style={{ color: config.color, opacity: 0.8 }}>
            {config.label}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
