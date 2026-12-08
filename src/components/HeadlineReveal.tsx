import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&';

function ScrambleWord({
  target,
  delayMs,
  accentColor,
}: {
  target: string;
  delayMs: number;
  accentColor: string;
}) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplay(target);
      return;
    }

    let frame = 0;
    let intervalId = 0;
    const totalFrames = 14;

    const startTimeout = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        frame += 1;
        const progress = frame / totalFrames;
        const resolvedCount = Math.floor(progress * target.length);

        const next = target
          .split('')
          .map((ch, idx) => {
            if (idx < resolvedCount) return ch;
            const g =
              SCRAMBLE_GLYPHS[
                Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)
              ];
            return ch === ch.toLowerCase() ? g.toLowerCase() : g;
          })
          .join('');

        setDisplay(next);
        if (frame >= totalFrames) {
          window.clearInterval(intervalId);
          setDisplay(target);
        }
      }, 42);
    }, delayMs);

    return () => {
      window.clearTimeout(startTimeout);
      window.clearInterval(intervalId);
    };
  }, [target, delayMs]);

  return (
    <span className="font-semibold" style={{ color: accentColor }}>
      {display}
    </span>
  );
}

const HEADLINE_WORDS = ['IS', 'IT', 'SAFE', 'TO', 'TRUST?'];

export function HeadlineReveal() {
  let charCounter = 0;

  return (
    <div className="mx-auto max-w-3xl text-center">
      <h1
        aria-label="Is it safe to trust?"
        className="font-display text-5xl sm:text-7xl font-extrabold uppercase tracking-tight leading-[0.96] flex flex-wrap justify-center gap-x-3 sm:gap-x-4 gap-y-1"
        style={{ color: 'var(--text)' }}
      >
        {HEADLINE_WORDS.map((word) => (
          <span key={word} className="inline-flex overflow-hidden">
            {word.split('').map((letter, idx) => {
              const delay = 0.04 + charCounter * 0.025;
              charCounter += 1;
              return (
                <motion.span
                  key={`${word}-${idx}`}
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.42,
                    delay,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block"
                >
                  {letter}
                </motion.span>
              );
            })}
          </span>
        ))}
      </h1>

      <p
        className="mt-4 text-sm sm:text-base font-normal uppercase tracking-[0.18em] max-w-2xl mx-auto leading-relaxed"
        style={{ color: 'var(--text-muted)' }}
      >
        See what&apos;s{' '}
        <ScrambleWord target="real" delayMs={260} accentColor="var(--risk-low)" />
        . Spot what&apos;s{' '}
        <ScrambleWord target="not" delayMs={520} accentColor="var(--pink)" />.
      </p>
    </div>
  );
}
