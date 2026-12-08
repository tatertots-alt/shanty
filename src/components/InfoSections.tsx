import { motion } from 'motion/react';
import {
  AlertTriangle,
  Info,
  Layers,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react';

const DETECTION_TAGS = [
  'Scam messages',
  'Phishing links',
  'AI-generated images',
  'Fake screenshots',
  'Forged documents',
];

const RED_FLAG_GUIDE = [
  {
    label: 'Countdown urgency',
    color: 'var(--risk-medium)',
    tip: '"Account blocked in 2 hours" or "disconnect tonight" to make you panic.',
  },
  {
    label: 'OTP / UPI PIN ask',
    color: 'var(--pink)',
    tip: 'Real banks never ask for OTPs, PINs, or QR scans to receive money.',
  },
  {
    label: 'Arrest / legal threats',
    color: 'var(--risk-high)',
    tip: 'Police and CBI never place anyone under "Digital Arrest" on video calls.',
  },
  {
    label: 'Brand impersonation',
    color: 'var(--teal)',
    tip: 'Messages using bank/courier names paired with personal mobile numbers.',
  },
  {
    label: 'Lookalike links',
    color: 'var(--risk-low)',
    tip: 'Extra hyphens, .xyz/.top domains, raw IPs, or shortened URLs.',
  },
];

export function InfoSections() {
  return (
    <section
      id="about-truthlens"
      aria-label="About TruthLens"
      className="mx-auto mt-20 max-w-4xl pt-12 border-t"
      style={{ borderColor: 'var(--card-border)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
      >
        <h2
          className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight"
          style={{ color: 'var(--text)' }}
        >
          About TruthLens
        </h2>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
          Plain-language digital trust checks with honest limits—always visible at a glance.
        </p>
      </motion.div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 1. What it does */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="tl-card rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'var(--plum-black)',
                borderColor: 'var(--pink)',
                color: 'var(--pink)',
              }}
            >
              <Info className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-base font-semibold" style={{ color: 'var(--text)' }}>
              What it does
            </h3>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Checks messages, links, and images for fraud, impersonation, or
            manipulation—and explains why in everyday words.
          </p>
        </motion.div>

        {/* 2. How it works */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.32, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="tl-card rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'var(--plum-black)',
                borderColor: 'var(--risk-low)',
                color: 'var(--risk-low)',
              }}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-base font-semibold" style={{ color: 'var(--text)' }}>
              How it works
            </h3>
          </div>
          <ol className="space-y-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            <li>
              <strong style={{ color: 'var(--pink)' }}>1. Submit:</strong> Paste text or a link, or upload an image.
            </li>
            <li>
              <strong style={{ color: 'var(--risk-low)' }}>2. Analyze:</strong> Rule-based + AI + DNS/TLS &amp; header checks inspect observable clues.
            </li>
            <li>
              <strong style={{ color: 'var(--risk-medium)' }}>3. Understand:</strong> Read the risk score, evidence, and safe next steps.
            </li>
          </ol>
        </motion.div>

        {/* 3. What it detects */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.32, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="tl-card rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'var(--plum-black)',
                borderColor: 'var(--pink)',
                color: 'var(--pink)',
              }}
            >
              <ScanSearch className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-base font-semibold" style={{ color: 'var(--text)' }}>
              What it detects
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {DETECTION_TAGS.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-lg border px-2.5 py-1 text-sm font-medium"
                style={{
                  backgroundColor: 'var(--plum-black)',
                  borderColor: 'var(--teal)',
                  color: 'var(--text)',
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </motion.div>

        {/* 4. Responsible AI & limits */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.32, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="tl-card rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'var(--plum-black)',
                borderColor: 'var(--risk-low)',
                color: 'var(--risk-low)',
              }}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-base font-semibold" style={{ color: 'var(--text)' }}>
              Responsible AI &amp; limits
            </h3>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            TruthLens never claims 100% certainty, returns{' '}
            <strong style={{ color: 'var(--text)' }}>Uncertain</strong> when clues are mixed,
            and never stores your uploads on a server database. Always confirm via official apps or{' '}
            <strong style={{ color: 'var(--text)' }}>1930</strong>.
          </p>
        </motion.div>

        {/* 5. Learn the Red Flags */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.32, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="tl-card md:col-span-2 rounded-2xl p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                style={{
                  backgroundColor: 'var(--plum-black)',
                  borderColor: 'var(--risk-medium)',
                  color: 'var(--risk-medium)',
                }}
              >
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="text-base font-semibold" style={{ color: 'var(--text)' }}>
                Learn the 5 classic red flags
              </h3>
            </div>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Spot fraud in seconds before tapping
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {RED_FLAG_GUIDE.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border p-3.5 space-y-1.5"
                style={{
                  backgroundColor: 'var(--plum-black)',
                  borderColor: 'var(--card-border)',
                  borderTopWidth: '3px',
                  borderTopColor: item.color,
                }}
              >
                <p
                  className="text-sm font-semibold"
                  style={{ color: item.color }}
                >
                  {item.label}
                </p>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {item.tip}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
