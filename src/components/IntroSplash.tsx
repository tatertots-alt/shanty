import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface IntroSplashProps {
  onFinish: () => void;
}

export function IntroSplash({ onFinish }: IntroSplashProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!visible) {
      onFinish();
      return;
    }

    const dismissTimer = window.setTimeout(() => {
      setVisible(false);
    }, 1150);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        setVisible(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(dismissTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, onFinish]);

  return (
    <AnimatePresence onExitComplete={onFinish}>
      {visible && (
        <motion.div
          key="intro-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => setVisible(false)}
          role="dialog"
          aria-label="TruthLens intro"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 cursor-pointer"
          style={{
            background:
              'radial-gradient(circle at center, var(--slate) 0%, var(--forest) 65%, var(--plum-black) 100%)',
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center"
          >
            <div
              className="flex h-20 w-20 items-center justify-center rounded-2xl border"
              style={{
                backgroundColor: 'var(--forest)',
                borderColor: 'var(--pink)',
                boxShadow: '0 0 42px rgba(218, 123, 147, 0.32)',
                color: 'var(--pink)',
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-11 w-11"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <motion.path
                  d="M12 2.5 4.5 5.8v5.5c0 4.8 3.2 9.1 7.5 10.2 4.3-1.1 7.5-5.4 7.5-10.2V5.8L12 2.5Z"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.circle
                  cx="11.5"
                  cy="11"
                  r="3"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.45, delay: 0.32 }}
                  style={{ stroke: 'var(--risk-low)' }}
                />
                <motion.path
                  d="m13.8 13.3 2.2 2.2"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.56 }}
                  style={{ stroke: 'var(--risk-low)' }}
                />
              </svg>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.3 }}
              className="mt-4 font-display text-3xl font-extrabold uppercase tracking-wider"
              style={{ color: 'var(--text)' }}
            >
              TruthLens
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.48 }}
              className="mt-1 text-sm"
              style={{ color: 'var(--text-muted)' }}
            >
              See what&apos;s real. Spot what&apos;s not.
            </motion.p>
          </motion.div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setVisible(false);
            }}
            className="mt-8 rounded-lg border px-4 py-2 text-sm font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
            style={{
              backgroundColor: 'var(--forest)',
              borderColor: 'var(--teal)',
              color: 'var(--text-muted)',
              minHeight: '44px',
            }}
          >
            Skip intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
