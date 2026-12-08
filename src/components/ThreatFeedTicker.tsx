import { AlertTriangle, CheckCircle2, Image as ImageIcon, Link2, ShieldAlert } from 'lucide-react';

interface FeedAlert {
  id: string;
  tag: string;
  text: string;
  level: 'HIGH' | 'MEDIUM' | 'LOW';
  Icon: typeof ShieldAlert;
}

const SAMPLE_ALERTS: FeedAlert[] = [
  {
    id: 'a1',
    tag: 'HIGH RISK',
    text: 'Phishing link flagged: hdfc-secure-kyc.xyz',
    level: 'HIGH',
    Icon: Link2,
  },
  {
    id: 'a2',
    tag: 'MEDIUM RISK',
    text: 'AI-generated image artifacts detected on viral receipt',
    level: 'MEDIUM',
    Icon: ImageIcon,
  },
  {
    id: 'a3',
    tag: 'HIGH RISK',
    text: 'Digital arrest script blocked: fake customs deposit demand',
    level: 'HIGH',
    Icon: ShieldAlert,
  },
  {
    id: 'a4',
    tag: 'LOW RISK',
    text: 'Verified official .sbi portal & calm delivery notice',
    level: 'LOW',
    Icon: CheckCircle2,
  },
  {
    id: 'a5',
    tag: 'HIGH RISK',
    text: 'Fake traffic e-challan SMS linking to lookalike payment site',
    level: 'HIGH',
    Icon: AlertTriangle,
  },
  {
    id: 'a6',
    tag: 'HIGH RISK',
    text: 'UPI Collect trap asking for PIN to "receive" OLX advance',
    level: 'HIGH',
    Icon: ShieldAlert,
  },
];

function getLevelColor(level: FeedAlert['level']) {
  if (level === 'HIGH') return 'var(--risk-high)';
  if (level === 'MEDIUM') return 'var(--risk-medium)';
  return 'var(--risk-low)';
}

export function ThreatFeedTicker() {
  const repeated = [...SAMPLE_ALERTS, ...SAMPLE_ALERTS];

  return (
    <section
      aria-label="Illustrative sample alerts ticker"
      className="mx-auto mt-8 max-w-4xl"
    >
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <ShieldAlert
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--pink)' }}
            aria-hidden="true"
          />
          <span
            className="text-sm font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            Illustrative sample alerts
          </span>
        </div>
        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Hover to pause
        </span>
      </div>

      <div
        className="tl-marquee-group relative overflow-hidden rounded-xl border py-2.5"
        style={{
          backgroundColor: 'rgba(28, 51, 52, 0.88)',
          borderColor: 'var(--card-border)',
        }}
      >
        <div className="tl-marquee-track gap-4 px-4">
          {repeated.map((item, index) => {
            const Icon = item.Icon;
            const color = getLevelColor(item.level);
            return (
              <div
                key={`${item.id}-${index}`}
                aria-hidden={index >= SAMPLE_ALERTS.length ? 'true' : undefined}
                className="inline-flex items-center gap-2.5 rounded-lg border px-3 py-1.5 text-sm shrink-0"
                style={{
                  backgroundColor: 'var(--forest)',
                  borderColor: 'rgba(255,255,255,0.08)',
                }}
              >
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={{ color }}
                  aria-hidden="true"
                />
                <span
                  className="font-mono text-sm font-semibold"
                  style={{ color }}
                >
                  {item.tag}
                </span>
                <span style={{ color: 'var(--text)' }}>{item.text}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
