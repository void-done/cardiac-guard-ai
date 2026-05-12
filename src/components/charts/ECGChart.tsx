'use client';
import { useRef, useEffect, useMemo } from 'react';
import type { CardiacStatus } from '@/types/ecg';

interface ECGChartProps {
  signal: { x: number; y: number }[];
  status?: CardiacStatus;
  height?: number;
  showGrid?: boolean;
  label?: string;
  className?: string;
  animated?: boolean;
}

const STATUS_COLORS: Record<CardiacStatus, string> = {
  normal: '#f5a623',   // amber (matching the screenshot)
  warning: '#f5a623',  // amber for warning
  critical: '#ff4444', // red for critical
};

const STATUS_GLOW: Record<CardiacStatus, string> = {
  normal: 'rgba(245, 166, 35, 0.4)',
  warning: 'rgba(245, 166, 35, 0.5)',
  critical: 'rgba(255, 68, 68, 0.6)',
};

export function ECGChart({
  signal,
  status = 'normal',
  height = 180,
  showGrid = true,
  label = 'Live ECG',
  className = '',
  animated = true,
}: ECGChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const color = STATUS_COLORS[status];
  const glow = STATUS_GLOW[status];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size matching CSS size
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;
    const PAD = { top: 12, bottom: 12, left: 8, right: 8 };
    const chartW = W - PAD.left - PAD.right;
    const chartH = H - PAD.top - PAD.bottom;

    // Clear
    ctx.clearRect(0, 0, W, H);

    // Draw grid
    if (showGrid) {
      // Major grid lines
      ctx.strokeStyle = 'rgba(79, 142, 247, 0.12)';
      ctx.lineWidth = 1;
      const gridCols = 10;
      const gridRows = 5;
      for (let i = 0; i <= gridCols; i++) {
        const x = PAD.left + (i / gridCols) * chartW;
        ctx.beginPath();
        ctx.moveTo(x, PAD.top);
        ctx.lineTo(x, PAD.top + chartH);
        ctx.stroke();
      }
      for (let i = 0; i <= gridRows; i++) {
        const y = PAD.top + (i / gridRows) * chartH;
        ctx.beginPath();
        ctx.moveTo(PAD.left, y);
        ctx.lineTo(PAD.left + chartW, y);
        ctx.stroke();
      }

      // Minor grid lines
      ctx.strokeStyle = 'rgba(79, 142, 247, 0.05)';
      ctx.lineWidth = 0.5;
      const minorCols = 50;
      const minorRows = 25;
      for (let i = 0; i <= minorCols; i++) {
        const x = PAD.left + (i / minorCols) * chartW;
        ctx.beginPath();
        ctx.moveTo(x, PAD.top);
        ctx.lineTo(x, PAD.top + chartH);
        ctx.stroke();
      }
      for (let i = 0; i <= minorRows; i++) {
        const y = PAD.top + (i / minorRows) * chartH;
        ctx.beginPath();
        ctx.moveTo(PAD.left, y);
        ctx.lineTo(PAD.left + chartW, y);
        ctx.stroke();
      }
    }

    if (signal.length < 2) return;

    // Draw ECG signal
    const n = signal.length;
    ctx.save();

    // Glow effect
    ctx.shadowColor = glow;
    ctx.shadowBlur = 12;

    // Main line
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    signal.forEach((pt, i) => {
      // Map y: 0 = bottom, 1 = top; invert for canvas
      const x = PAD.left + (i / (n - 1)) * chartW;
      const y = PAD.top + chartH - pt.y * chartH;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Inner glow line
    ctx.shadowBlur = 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    signal.forEach((pt, i) => {
      const x = PAD.left + (i / (n - 1)) * chartW;
      const y = PAD.top + chartH - pt.y * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw "cursor" line at end (the writing tip)
    if (animated && signal.length > 0) {
      const lastPt = signal[signal.length - 1];
      const lastX = PAD.left + ((n - 1) / (n - 1)) * chartW;
      const lastY = PAD.top + chartH - lastPt.y * chartH;
      
      ctx.shadowBlur = 20;
      ctx.shadowColor = color;
      ctx.beginPath();
      ctx.arc(lastX, lastY, 3, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }

    ctx.restore();
  }, [signal, status, color, glow, showGrid, animated]);

  return (
    <div className={`relative w-full rounded-lg overflow-hidden ecg-grid ${className}`} style={{ height }}>
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ display: 'block' }}
      />
      {label && (
        <div className="absolute top-2 left-3 flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-xs text-amber-400/80 font-mono font-medium">{label}</span>
        </div>
      )}
    </div>
  );
}

/**
 * Static ECG chart for displaying a fixed waveform
 */
interface StaticECGProps {
  signal: number[];
  status?: CardiacStatus;
  height?: number;
  className?: string;
  label?: string;
}

export function StaticECGChart({ signal, status = 'normal', height = 140, className = '', label }: StaticECGProps) {
  // Convert raw signal array to {x, y} format
  const chartData = useMemo(() => 
    signal.map((y, i) => ({ x: i, y })),
    [signal]
  );
  
  return (
    <ECGChart
      signal={chartData}
      status={status}
      height={height}
      className={className}
      animated={false}
      label={label}
    />
  );
}
