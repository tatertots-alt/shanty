import { useEffect, useState } from 'react';
import { animate, motion } from 'motion/react';
import { ShieldAlert, ShieldCheck, AlertTriangle, HelpCircle } from 'lucide-react';
import { Verdict } from '../types/analysis';

interface RiskGaugeProps {
  verdict: Verdict;
  confidence: number;
  category: string;
}

const VERDICT_META: Record<
  Verdict,
  {
    label: string;
    colorVar: string;
    glowRgba: string;
    defaultFillRatio: number;
    Icon: typeof ShieldCheck;
  }
> = {
  LOW: {
    label: 'LOW RISK',
    colorVar: 'var(--risk-low)',
    glowRgba: 'rgba(79, 163, 160, 0.28)',
    defaultFillRatio: 0.22,
    Icon: ShieldCheck,
  },
  MEDIUM: {
    label: 'MEDIUM RISK',
    colorVar: 'var(--risk-medium)',
    glowRgba: 'rgba(227, 183, 120, 0.26)',
    defaultFillRatio: 0.56,
    Icon: AlertTriangle,
  },
  HIGH: {
    label: 'HIGH RISK',
    colorVar: 'var(--risk-high)',
    glowRgba: 'rgba(232, 93, 127, 0.34)',
    defaultFillRatio: 0.9,
    Icon: ShieldAlert,
  },
  UNCERTAIN: {
    label: 'UNCERTAIN',
    colorVar: 'var(--risk-uncertain)',
    glowRgba: 'rgba(169, 184, 190, 0.18)',
    defaultFillRatio: 0.45,
    Icon: HelpCircle,
  },
};

const BURST_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export function RiskGauge({ verdict, confidence, category }: RiskGaugeProps) {
  const meta = VERDICT_META[verdict] ?? VERDICT_META.UNCERTAIN;
  const Icon = meta.Icon;

  const targetConfidence = Math.max(0, Math.min(100, Math.round(confidence)));
  const [displayConfidence, setDisplayConfidence] = useState(0);
  const [arcReady, setArcReady] = useState(false);

  useEffect(() => {
    setArcReady(false);
    const raf = requestAnimationFrame(() => setArcReady(true));
    const controls = animate(0, targetConfidence, {
      duration: 0.75,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplayConfidence(Math.round(latest)),
    });
    return () => {
      cancelAnimationFrame(raf);
      controls.stop();
    };
  }, [targetConfidence, verdict]);

  const riskRatio = (() => {
    if (verdict === 'HIGH') return 0.72 + (targetConfidence / 100) * 0.26;
    if (verdict === 'MEDIUM') return 0.42 + (targetConfidence / 100) * 0.22;
    if (verdict === 'LOW') return 0.12 + ((100 - targetConfidence) / 100) * 0.18;
    return meta.defaultFillRatio;
  })();

  const clampedRatio = Math.max(0.08, Math.min(1, riskRatio));
  const radius = 92;
  const circumference = Math.PI * radius;
  const targetOffset = circumference * (1 - clampedRatio);
  const dashOffset = arcReady ? targetOffset : circumference;

  const needleAngleDeg = arcReady ? -90 + clampedRatio * 180 : -90;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const angle = Math.PI * (1 - t);
    const cx = 110;
    const cy = 110;
    const rInner = 73;
    const rOuter = 79;
    return {
      x1: cx + rInner * Math.cos(angle),
      y1: cy - rInner * Math.sin(angle),
      x2: cx + rOuter * Math.cos(angle),
      y2: cy - rOuter * Math.sin(angle),
    };
  });

  return (
    <div className="relative flex flex-col items-center text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1 h-32 w-56 rounded-full opacity-80 transition-colors duration-500"
        style={{
          background: `radial-gradient(circle, ${meta.glowRgba} 0%, transparent 72%)`,
        }}
      />

      <div className="relative w-64 h-40 flex items-end justify-center">
        <svg
          viewBox="0 0 220 132"
          className="w-full h-full overflow-visible"
          role="img"
          aria-label={`Risk gauge showing ${meta.label} with ${targetConfidence}% confidence`}
        >
          {ticks.map((tick, i) => (
            <line
              key={i}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke="var(--gridline)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          ))}

          {/* Track in --forest */}
          <path
            d="M 18 110 A 92 92 0 0 1 202 110"
            fill="none"
            stroke="var(--forest)"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Active arc in risk color */}
          <path
            d="M 18 110 A 92 92 0 0 1 202 110"
            fill="none"
            stroke={meta.colorVar}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{
              transition: 'stroke-dashoffset 750ms cubic-bezier(0.16, 1, 0.3, 1)',
              filter: `drop-shadow(0 0 10px ${meta.glowRgba})`,
            }}
          />

          {/* Animated gauge needle in risk color */}
          <g
            transform={`translate(110 110) rotate(${needleAngleDeg})`}
            style={{
              transition: 'transform 750ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-66"
              stroke={meta.colorVar}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="6" fill={meta.colorVar} />
            <circle cx="0" cy="0" r="2.5" fill="var(--plum-black)" />
          </g>
        </svg>
      </div>

      {/* Verdict badge + dramatic reveal burst / pulse ring */}
      <div className="mt-1 flex flex-col items-center">
        <div className="relative inline-flex items-center justify-center">
          {/* Particle burst on LOW (teal sparkles) */}
          {verdict === 'LOW' &&
            BURST_ANGLES.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const dx = Math.cos(rad) * 44;
              const dy = Math.sin(rad) * 24;
              return (
                <motion.span
                  key={`${verdict}-${idx}`}
                  aria-hidden="true"
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 0.95 }}
                  animate={{ x: dx, y: dy, scale: 1.15, opacity: 0 }}
                  transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--risk-low)' }}
                />
              );
            })}

          {/* Expanding pulse ring on HIGH or MEDIUM */}
          {(verdict === 'HIGH' || verdict === 'MEDIUM') && (
            <motion.span
              key={`ring-${verdict}-${targetConfidence}`}
              aria-hidden="true"
              initial={{ scale: 0.85, opacity: 0.8 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-0 rounded-lg border-2"
              style={{ borderColor: meta.colorVar }}
            />
          )}

          <motion.div
            key={`badge-${verdict}-${targetConfidence}`}
            initial={{ scale: 0.9, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            className="relative inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-sm font-bold tracking-wide"
            style={{
              backgroundColor: 'var(--plum-black)',
              borderColor: meta.colorVar,
              color: meta.colorVar,
            }}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{meta.label}</span>
          </motion.div>
        </div>

        <p
          className="mt-2 text-sm font-medium tabular-nums"
          style={{ color: 'var(--text-muted)' }}
        >
          <span
            className="font-mono text-base font-semibold"
            style={{ color: 'var(--text)' }}
          >
            {displayConfidence}%
          </span>{' '}
          confidence
        </p>
        <p
          className="mt-1.5 text-sm font-medium"
          style={{ color: 'var(--text)' }}
        >
          {category}
        </p>
      </div>
    </div>
  );
}
