import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { Cpu, FileSearch, ShieldCheck } from 'lucide-react';

interface StepItem {
  num: string;
  title: string;
  subtitle: string;
  detail: string;
  accent: string;
  Icon: typeof FileSearch;
}

const STEPS: StepItem[] = [
  {
    num: '01',
    title: 'Submit',
    subtitle: 'Paste text, check a URL, or drop a photo or screenshot',
    detail:
      'Works across English, Hindi, Marathi, and Hinglish messages as well as suspicious links and screenshots.',
    accent: 'var(--pink)',
    Icon: FileSearch,
  },
  {
    num: '02',
    title: 'Analyze',
    subtitle: 'Inspect observable scam & manipulation cues',
    detail:
      'Looks for artificial urgency, OTP/UPI coercion, lookalike domains, TLS status, and visual editing artifacts.',
    accent: 'var(--risk-low)',
    Icon: Cpu,
  },
  {
    num: '03',
    title: 'Understand',
    subtitle: 'Clear verdict, plain reasons, and immediate next steps',
    detail:
      'See the risk gauge, highlighted danger phrases, and a printable checklist you can share with family.',
    accent: 'var(--risk-medium)',
    Icon: ShieldCheck,
  },
];

export function PinnedHowItWorks() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start center', 'end center'],
  });

  const progressWidth = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) return;
    const next = latest < 0.33 ? 0 : latest < 0.68 ? 1 : 2;
    setActiveStep((prev) => (prev === next ? prev : next));
  });

  return (
    <section
      id="how-it-works-scene"
      ref={containerRef}
      aria-label="How TruthLens works in 3 steps"
      className="mx-auto mt-16 max-w-4xl lg:min-h-[125vh] relative"
    >
      <div className="lg:sticky lg:top-24 tl-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b" style={{ borderColor: 'var(--card-border)' }}>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--pink)' }}>
              In under 60 seconds
            </p>
            <h2
              className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight"
              style={{ color: 'var(--text)' }}
            >
              How TruthLens works
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {STEPS.map((s, idx) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setActiveStep(idx)}
                className="rounded-lg border px-3 py-2 text-sm font-semibold transition-colors cursor-pointer"
                style={{
                  minHeight: '44px',
                  backgroundColor:
                    activeStep === idx ? 'var(--plum-black)' : 'var(--forest)',
                  borderColor:
                    activeStep === idx ? s.accent : 'var(--card-border)',
                  color: activeStep === idx ? s.accent : 'var(--text-muted)',
                }}
              >
                {s.num} {s.title}
              </button>
            ))}
          </div>
        </div>

        {/* Scroll progress bar */}
        <div
          className="mt-4 h-1.5 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--slate)' }}
          aria-hidden="true"
        >
          <motion.div
            style={{
              width: progressWidth,
              background: 'linear-gradient(90deg, var(--pink), var(--risk-low), var(--risk-medium))',
            }}
            className="h-full rounded-full"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {STEPS.map((step, idx) => {
            const Icon = step.Icon;
            const isActive = activeStep === idx;
            return (
              <motion.div
                key={step.num}
                animate={{
                  scale: isActive ? 1.02 : 0.985,
                  opacity: isActive ? 1 : 0.72,
                }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setActiveStep(idx)}
                className="rounded-xl border p-5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: isActive
                    ? 'var(--plum-black)'
                    : 'rgba(28, 51, 52, 0.85)',
                  borderColor: isActive ? step.accent : 'var(--card-border)',
                  boxShadow: isActive
                    ? `0 0 26px -8px ${step.accent}`
                    : 'none',
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="font-mono text-sm font-bold"
                    style={{ color: step.accent }}
                  >
                    STEP {step.num}
                  </span>
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-lg border"
                    style={{
                      backgroundColor: 'var(--forest)',
                      borderColor: step.accent,
                      color: step.accent,
                    }}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <h3
                  className="mt-3 text-lg font-bold"
                  style={{ color: 'var(--text)' }}
                >
                  {step.title}
                </h3>
                <p
                  className="mt-1 text-sm font-medium"
                  style={{ color: step.accent }}
                >
                  {step.subtitle}
                </p>
                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {step.detail}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
