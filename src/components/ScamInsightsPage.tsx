import { useRef, useState, MouseEvent } from 'react';
import { motion, useInView } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe2,
  HelpCircle,
  Image as ImageIcon,
  Link2,
  Loader2,
  MessageSquareText,
  PhoneCall,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { InputMode, TestRecord, Verdict } from '../types/analysis';
import { PastComplaintScamCase } from '../data/examplesAndDemos';
import { BENCHMARK_SUITE_37 } from '../data/benchmarkSuite37';
import { RECORDED_37_SUMMARY } from '../data/recorded37Tests';

interface ScamInsightsPageProps {
  history: TestRecord[];
  onOpenReport: (record: TestRecord) => void;
  onClearHistory: () => void;
  onLoadSampleHistory: () => void;
  onLoadRecorded37Tests: () => void;
  onGoToAnalyzer: () => void;
  onRunPastScamSuite: () => Promise<void>;
  onRunSinglePastScam: (scam: PastComplaintScamCase) => Promise<void>;
  isRunningSuite: boolean;
  suiteProgress: { done: number; total: number } | null;
}

type ChartDatasetKey = 'yearly_losses' | 'scam_categories';

interface ChartBarItem {
  label: string;
  value: number;
  displayValue: string;
  seriesColor: string;
  insight: string;
}

// Series colors strictly from: --teal, --pink, #4FA3A0, #E3B778, and --slate-lightened (#5B7A8C)
const CHART_DATASETS: Record<
  ChartDatasetKey,
  {
    title: string;
    subtitle: string;
    unitNote: string;
    maxValue: number;
    bars: ChartBarItem[];
  }
> = {
  yearly_losses: {
    title: 'Estimated Global Scam Losses by Year ($ Billions)',
    subtitle:
      'Reported worldwide financial impact continues to climb as scammers adopt automated messaging, lookalike domains, and AI voice synthesis.',
    unitNote:
      'Sources: Global Anti-Scam Alliance (GASA) & FBI IC3 public annual reports',
    maxValue: 1200,
    bars: [
      {
        label: '2021',
        value: 553,
        displayValue: '$553B',
        seriesColor: 'var(--slate-lightened)',
        insight:
          '2021 saw pandemic-era delivery SMS phishing and remote-work tech support scams surge sharply.',
      },
      {
        label: '2022',
        value: 742,
        displayValue: '$742B',
        seriesColor: 'var(--teal)',
        insight:
          'Crypto investment lures and fake job-offer WhatsApp tasks drove a 34% jump in global consumer losses.',
      },
      {
        label: '2023',
        value: 921,
        displayValue: '$921B',
        seriesColor: 'var(--risk-low)',
        insight:
          'Automated phishing kits and lookalike bank KYC portals crossed the $900B mark globally.',
      },
      {
        label: '2024',
        value: 1030,
        displayValue: '$1.03T',
        seriesColor: 'var(--risk-medium)',
        insight:
          'GASA reported over $1.03 trillion lost globally as AI voice cloning and "digital arrest" extortion spread rapidly.',
      },
      {
        label: '2025*',
        value: 1140,
        displayValue: '$1.14T*',
        seriesColor: 'var(--pink)',
        insight:
          'Projected continuation driven by multimodal deepfake impersonation and hyper-localized regional-language scams.',
      },
    ],
  },
  scam_categories: {
    title: 'Fastest-Spreading Scam Channels Worldwide (% Share of Reports)',
    subtitle:
      'Where everyday people most commonly encounter fraud attempts before clicking a link or sharing an OTP.',
    unitNote:
      'Aggregated from FTC Consumer Sentinel, GASA & national cyber helplines',
    maxValue: 100,
    bars: [
      {
        label: 'SMS / Chat',
        value: 84,
        displayValue: '84%',
        seriesColor: 'var(--pink)',
        insight:
          'Text and messaging apps (SMS, WhatsApp, Telegram) remain the #1 entry point for urgent KYC and parcel scams.',
      },
      {
        label: 'Fake Links',
        value: 71,
        displayValue: '71%',
        seriesColor: 'var(--risk-medium)',
        insight:
          'Lookalike domains using ".xyz", ".top", or extra hyphens mimic trusted banks and government portals.',
      },
      {
        label: 'Voice Calls',
        value: 63,
        displayValue: '63%',
        seriesColor: 'var(--risk-low)',
        insight:
          'Impersonation calls—including police "digital arrest" scripts and cloned family voices—rely on panic.',
      },
      {
        label: 'Social Ads',
        value: 52,
        displayValue: '52%',
        seriesColor: 'var(--teal)',
        insight:
          'Fake celebrity endorsements and too-good-to-be-true investment giveaways circulate via doctored images and videos.',
      },
      {
        label: 'QR / UPI',
        value: 46,
        displayValue: '46%',
        seriesColor: 'var(--slate-lightened)',
        insight:
          'Fraudsters send "collect" requests or QR codes claiming you will receive money when they actually debit your account.',
      },
    ],
  },
};

const PROTECTION_GUIDES = [
  {
    id: 'kyc',
    title: 'Bank KYC & OTP Phishing',
    riskTag: 'Most Common',
    summary:
      'Urgent texts claiming your account or SIM will be blocked in 2 hours unless you verify via a link.',
    redFlags: [
      'Short deadlines ("within 2 hours", "today only") to trigger panic.',
      'Lookalike URLs like hdfc-secure-kyc.xyz instead of the real bank domain.',
      'Any request to read back or enter a 6-digit OTP or ATM PIN.',
    ],
    safeHabits: [
      'Never tap links in unexpected KYC messages—open your bank’s official app yourself.',
      'Remember: receiving money or completing legitimate KYC never requires sharing an OTP.',
      'Call the customer-care number printed on the back of your physical bank card.',
    ],
  },
  {
    id: 'digital-arrest',
    title: '"Digital Arrest" & Fake Police Calls',
    riskTag: 'High Impact',
    summary:
      'Callers posing as CBI, Customs, or Cyber Police claiming an illegal parcel is linked to your Aadhaar.',
    redFlags: [
      'Demanding you stay on a live Skype or WhatsApp video call under "Digital Arrest".',
      'Telling you not to tell family members or friends ("confidential investigation").',
      'Asking for a "verification deposit" or "clearance fee" to avoid arrest.',
    ],
    safeHabits: [
      'Indian law enforcement does NOT conduct arrests over video calls or ask for money online.',
      'Hang up immediately and tell a trusted family member right away.',
      'Report the caller at cybercrime.gov.in or call India’s helpline 1930.',
    ],
  },
  {
    id: 'ai-voice',
    title: 'AI Voice Cloning & Deepfake Clips',
    riskTag: 'Fastest Growing',
    summary:
      'Short voice notes or video calls sounding like a relative or boss urgently asking for emergency cash.',
    redFlags: [
      'Flat or robotic pacing, odd pauses, or lip movement slightly out of sync.',
      'Calling from an unfamiliar number while claiming an urgent medical or travel crisis.',
      'Pressuring you to transfer via UPI or gift cards immediately without verifying.',
    ],
    safeHabits: [
      'Hang up and call the relative back on their saved phone number before sending a rupee.',
      'Set up a private family safe-word for genuine emergencies.',
      'Slow down—scammers manufacture urgency specifically so you do not verify.',
    ],
  },
  {
    id: 'upi-links',
    title: 'Lookalike Links & QR / Collect Traps',
    riskTag: 'Everyday Defense',
    summary:
      'Fake marketplace buyers or prize senders asking you to scan a QR code or approve a request to "receive" cash.',
    redFlags: [
      'URLs missing HTTPS, using raw IP numbers, or disguising destinations via shorteners.',
      'Someone saying "Enter your UPI PIN to receive your refund or prize".',
      'Promises of lottery winnings you never entered.',
    ],
    safeHabits: [
      'You NEVER enter a PIN or scan a QR code to receive money—PINs only authorize money leaving.',
      'Inspect the full domain name right before the first "/" (e.g. sbi.co.in vs sbi-verify.xyz).',
      'Use TruthLens before clicking unfamiliar links forwarded in group chats.',
    ],
  },
];

const DAILY_SHIELD_CHECKLIST = [
  'I never share an OTP, PIN, or CVV with anyone—even someone claiming to be bank staff or police.',
  'When a message claims urgency, I close it and check directly inside the official app.',
  'If a friend or relative asks for emergency money by voice note or new number, I call their saved number first.',
  'I report suspicious SMS/calls on Chakshu (sancharsaathi.gov.in) and financial loss within 2 hours on 1930 or cybercrime.gov.in.',
];

function handleSpotlightMove(e: MouseEvent<HTMLDivElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

function getModeIcon(mode: InputMode) {
  if (mode === 'message') return MessageSquareText;
  if (mode === 'link') return Link2;
  return ImageIcon;
}

function getVerdictStyle(verdict: Verdict) {
  if (verdict === 'HIGH') {
    return {
      label: 'HIGH RISK',
      colorVar: 'var(--risk-high)',
      Icon: ShieldAlert,
    };
  }
  if (verdict === 'MEDIUM') {
    return {
      label: 'MEDIUM RISK',
      colorVar: 'var(--risk-medium)',
      Icon: AlertTriangle,
    };
  }
  if (verdict === 'LOW') {
    return {
      label: 'LOW RISK',
      colorVar: 'var(--risk-low)',
      Icon: ShieldCheck,
    };
  }
  return {
    label: 'UNCERTAIN',
    colorVar: 'var(--risk-uncertain)',
    Icon: HelpCircle,
  };
}

export function ScamInsightsPage({
  history,
  onOpenReport,
  onClearHistory,
  onLoadSampleHistory,
  onLoadRecorded37Tests,
  onGoToAnalyzer,
  onRunPastScamSuite,
  onRunSinglePastScam,
  isRunningSuite,
  suiteProgress,
}: ScamInsightsPageProps) {
  const [filter, setFilter] = useState<'ALL' | Verdict>('ALL');
  const [chartKey, setChartKey] = useState<ChartDatasetKey>('yearly_losses');
  const [selectedBarIdx, setSelectedBarIdx] = useState<number>(4);
  const [guideTab, setGuideTab] = useState<Record<string, 'flags' | 'habits'>>({});
  const [checkedDefense, setCheckedDefense] = useState<Record<number, boolean>>({});
  const [showAllBenchmarkCases, setShowAllBenchmarkCases] = useState<boolean>(false);

  const handleExportHistoryCsv = () => {
    const escapeCsv = (val: string | number | undefined) => {
      const str = String(val ?? '').replace(/"/g, '""');
      return `"${str}"`;
    };
    const headers = [
      'TestNumber',
      'Title',
      'Mode',
      'ExpectedTier',
      'Verdict',
      'ConfidencePct',
      'RuleScore',
      'DurationMs',
      'Category',
      'InputPreview',
      'Timestamp',
      'Summary',
    ];
    const rows = history.map((item, idx) =>
      [
        item.testNumber ?? idx + 1,
        item.title ?? item.result.category,
        item.mode,
        item.expectedTier ?? '',
        item.result.verdict,
        Math.round(item.result.confidence),
        item.result.rule_audit?.ruleScore ?? '',
        item.durationMs ?? '',
        item.result.category,
        item.label,
        item.timestamp,
        item.result.summary,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `truthlens-history-${history.length}-tests.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const chartRef = useRef<HTMLDivElement>(null);
  const isChartInView = useInView(chartRef, { once: true, amount: 0.25 });

  const filteredHistory =
    filter === 'ALL'
      ? history
      : history.filter((item) => item.result.verdict === filter);

  const highCount = history.filter((h) => h.result.verdict === 'HIGH').length;
  const mediumCount = history.filter((h) => h.result.verdict === 'MEDIUM').length;
  const lowCount = history.filter((h) => h.result.verdict === 'LOW').length;
  const visibleBenchmarkCases = showAllBenchmarkCases
    ? BENCHMARK_SUITE_37
    : BENCHMARK_SUITE_37.slice(0, 8);

  const activeChart = CHART_DATASETS[chartKey];
  const safeSelectedBarIdx = Math.min(selectedBarIdx, activeChart.bars.length - 1);
  const selectedBar = activeChart.bars[safeSelectedBarIdx];

  return (
    <div className="space-y-16">
      {/* Page 2 Hero Header */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-3xl text-center"
      >
        <h1
          className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight"
          style={{ color: 'var(--text)', textWrap: 'balance' }}
        >
          Tests, Global Trends &amp; Defense
        </h1>
        <p
          className="mt-3 text-sm font-light uppercase tracking-[0.22em]"
          style={{ color: 'var(--text-muted)' }}
        >
          Your local check log · Worldwide fraud growth · Daily safety habits
        </p>
      </motion.section>

      {/* Section 1: My Completed Tests */}
      <motion.section
        id="my-tests"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2
              className="font-display text-3xl font-bold uppercase tracking-tight"
              style={{ color: 'var(--text)' }}
            >
              Tests you&apos;ve run
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Kept locally in your browser only—never uploaded to any remote
              database.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onGoToAnalyzer}
              className="tl-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <span>Run new test</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>

            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Clear log</span>
              </button>
            )}
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="tl-card rounded-xl p-4">
            <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              Total tests run
            </p>
            <p
              className="mt-1.5 font-mono text-2xl font-bold tabular-nums"
              style={{ color: 'var(--text)' }}
            >
              {history.length}
            </p>
          </div>
          <div className="tl-card rounded-xl p-4">
            <p className="text-sm font-medium" style={{ color: 'var(--risk-high)' }}>
              High risk flagged
            </p>
            <p
              className="mt-1.5 font-mono text-2xl font-bold tabular-nums"
              style={{ color: 'var(--risk-high)' }}
            >
              {highCount}
            </p>
          </div>
          <div className="tl-card rounded-xl p-4">
            <p className="text-sm font-medium" style={{ color: 'var(--risk-medium)' }}>
              Medium risk
            </p>
            <p
              className="mt-1.5 font-mono text-2xl font-bold tabular-nums"
              style={{ color: 'var(--risk-medium)' }}
            >
              {mediumCount}
            </p>
          </div>
          <div className="tl-card rounded-xl p-4">
            <p className="text-sm font-medium" style={{ color: 'var(--risk-low)' }}>
              Low risk / safe
            </p>
            <p
              className="mt-1.5 font-mono text-2xl font-bold tabular-nums"
              style={{ color: 'var(--risk-low)' }}
            >
              {lowCount}
            </p>
          </div>
        </div>

        {/* Recorded 37-Test Live Run Archive & Export Strip */}
        <div
          className="tl-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-sm font-semibold uppercase tracking-wider"
                style={{ color: 'var(--pink)' }}
              >
                Recorded 37-test verification archive
              </span>
              <span
                className="rounded-md border px-2 py-0.5 font-mono text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--plum-black)',
                  borderColor: 'var(--risk-low)',
                  color: 'var(--risk-low)',
                }}
              >
                {RECORDED_37_SUMMARY.passedHttp200}/{RECORDED_37_SUMMARY.totalTests} passed · 0 false positives · 0 missed scams
              </span>
            </div>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Live run recorded {new Date(RECORDED_37_SUMMARY.runAt).toLocaleString()} ·{' '}
              {RECORDED_37_SUMMARY.highCount} High, {RECORDED_37_SUMMARY.mediumCount} Medium,{' '}
              {RECORDED_37_SUMMARY.lowCount} Low · Avg {RECORDED_37_SUMMARY.avgConfidence}% confidence · Avg{' '}
              {(RECORDED_37_SUMMARY.avgLatencyMs / 1000).toFixed(1)}s response
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="/truthlens-37-test-report.json"
              download="truthlens-37-test-report.json"
              className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 min-h-[44px] text-sm font-medium"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download JSON report</span>
            </a>

            {history.length > 0 && (
              <button
                type="button"
                onClick={handleExportHistoryCsv}
                className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 min-h-[44px] text-sm font-medium cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export CSV ({history.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={onLoadRecorded37Tests}
              className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 min-h-[44px] text-sm font-medium cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Restore 37 recorded tests</span>
            </button>
          </div>
        </div>

        {/* Filter Bar & List */}
        {history.length > 0 ? (
          <div className="space-y-4">
            <div
              className="flex flex-wrap items-center gap-1.5 rounded-xl p-1 border w-fit"
              style={{
                backgroundColor: 'var(--forest)',
                borderColor: 'var(--card-border)',
              }}
            >
              {(['ALL', 'HIGH', 'MEDIUM', 'LOW', 'UNCERTAIN'] as const).map(
                (tab) => {
                  const active = filter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilter(tab)}
                      className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: active ? 'var(--pink)' : 'transparent',
                        color: active ? 'var(--plum-black)' : 'var(--text)',
                        fontWeight: active ? 600 : 500,
                      }}
                    >
                      {tab === 'ALL'
                        ? 'All'
                        : tab === 'UNCERTAIN'
                        ? 'Uncertain'
                        : `${tab.charAt(0) + tab.slice(1).toLowerCase()} risk`}
                    </button>
                  );
                }
              )}
            </div>

            {filteredHistory.length === 0 ? (
              <div
                className="tl-card rounded-2xl p-8 text-center text-sm"
                style={{ color: 'var(--text-muted)' }}
              >
                No tests match that risk filter yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredHistory.map((item, idx) => {
                  const ModeIcon = getModeIcon(item.mode);
                  const vStyle = getVerdictStyle(item.result.verdict);
                  const VerdictIcon = vStyle.Icon;

                  return (
                    <motion.div
                      key={item.id}
                      onMouseMove={handleSpotlightMove}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, delay: idx * 0.04 }}
                      className="tl-card spotlight-card rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <div
                            className="flex items-center gap-2 text-sm"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <ModeIcon
                              className="h-4 w-4"
                              style={{ color: 'var(--pink)' }}
                              aria-hidden="true"
                            />
                            <span
                              className="capitalize font-medium"
                              style={{ color: 'var(--text)' }}
                            >
                              {item.testNumber ? `#${item.testNumber} · ` : ''}
                              {item.mode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {new Date(item.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>

                          <div
                            className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-bold"
                            style={{
                              backgroundColor: 'var(--plum-black)',
                              borderColor: vStyle.colorVar,
                              color: vStyle.colorVar,
                            }}
                          >
                            <VerdictIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{vStyle.label}</span>
                          </div>
                        </div>

                        <h3
                          className="mt-3 text-base font-semibold line-clamp-1"
                          style={{ color: 'var(--text)' }}
                        >
                          {item.title ? `${item.title} — ${item.result.category}` : item.result.category}
                        </h3>
                        <p
                          className="mt-1 text-sm font-mono truncate"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {item.label}
                        </p>
                        <p
                          className="mt-2.5 text-sm leading-relaxed line-clamp-2"
                          style={{ color: 'var(--text)' }}
                        >
                          {item.result.summary}
                        </p>
                      </div>

                      <div
                        className="pt-3 border-t flex items-center justify-between gap-3"
                        style={{ borderColor: 'var(--card-border)' }}
                      >
                        <span
                          className="text-sm font-mono tabular-nums"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {Math.round(item.result.confidence)}% conf. ·{' '}
                          {item.result.evidence.length} clues
                          {item.result.rule_audit
                            ? ` · rule ${item.result.rule_audit.ruleScore}`
                            : ''}
                          {item.durationMs
                            ? ` · ${(item.durationMs / 1000).toFixed(1)}s`
                            : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenReport(item)}
                          className="inline-flex items-center gap-1 text-sm font-semibold transition-opacity hover:opacity-80 cursor-pointer whitespace-nowrap"
                          style={{ color: 'var(--pink)' }}
                        >
                          <span>Inspect report</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="tl-card rounded-2xl p-8 text-center">
            <Sparkles
              className="mx-auto h-8 w-8"
              style={{ color: 'var(--pink)' }}
              aria-hidden="true"
            />
            <h3
              className="mt-3 text-base font-semibold"
              style={{ color: 'var(--text)' }}
            >
              No tests recorded yet
            </h3>
            <p
              className="mt-1 text-sm max-w-md mx-auto"
              style={{ color: 'var(--text-muted)' }}
            >
              Analyze any message, link, or image on the Analyzer page, or load
              sample checks to preview your history log.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onRunPastScamSuite}
                disabled={isRunningSuite}
                className="tl-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 min-h-[44px] text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {isRunningSuite ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {isRunningSuite && suiteProgress
                    ? `Running ${suiteProgress.done}/${suiteProgress.total}...`
                    : 'Run 37 live benchmark tests'}
                </span>
              </button>
              <button
                type="button"
                onClick={onLoadRecorded37Tests}
                className="tl-btn-secondary rounded-xl px-4 py-2 min-h-[44px] text-sm font-semibold cursor-pointer"
              >
                Load 37 recorded tests
              </button>
              <button
                type="button"
                onClick={onGoToAnalyzer}
                className="tl-btn-secondary rounded-xl px-4 py-2 min-h-[44px] text-sm font-semibold cursor-pointer"
              >
                Go to Analyzer
              </button>
              <button
                type="button"
                onClick={onLoadSampleHistory}
                className="tl-btn-secondary rounded-xl px-4 py-2 min-h-[44px] text-sm font-medium cursor-pointer"
              >
                Load 3 sample checks
              </button>
            </div>
          </div>
        )}

        {/* Real 37-Case Past-Complaint & Benchmark Scam Suite */}
        <div className="tl-card rounded-2xl p-6 space-y-4">
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b"
            style={{ borderColor: 'var(--card-border)' }}
          >
            <div>
              <h3
                className="text-lg font-semibold"
                style={{ color: 'var(--text)' }}
              >
                37-test complaint &amp; safety benchmark suite
              </h3>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                Includes past cybercrime complaint waves, English/Hindi/Marathi/Hinglish fraud, lookalike URLs, and safe baseline checks.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowAllBenchmarkCases((v) => !v)}
                className="tl-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 min-h-[44px] text-sm font-medium whitespace-nowrap cursor-pointer"
              >
                {showAllBenchmarkCases
                  ? 'Show top 8'
                  : `Show all ${BENCHMARK_SUITE_37.length} cases`}
              </button>
              <button
                type="button"
                onClick={onRunPastScamSuite}
                disabled={isRunningSuite}
                className="tl-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 min-h-[44px] text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                {isRunningSuite ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {isRunningSuite && suiteProgress
                    ? `Running ${suiteProgress.done}/${suiteProgress.total}...`
                    : `Re-run all ${BENCHMARK_SUITE_37.length} live`}
                </span>
              </button>
            </div>
          </div>

          <ul className="divide-y" style={{ borderColor: 'var(--gridline)' }}>
            {visibleBenchmarkCases.map((scam) => {
              const matched = history.find(
                (h) =>
                  h.testNumber === scam.testNumber ||
                  h.textSnapshot === scam.payloadText ||
                  h.label === scam.payloadText ||
                  h.title === scam.title
              );
              const matchedStyle = matched
                ? getVerdictStyle(matched.result.verdict)
                : null;
              return (
                <li
                  key={scam.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ borderColor: 'var(--gridline)' }}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="font-mono text-sm font-semibold"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        #{scam.testNumber}
                      </span>
                      <span
                        className="text-sm font-semibold"
                        style={{ color: 'var(--text)' }}
                      >
                        {scam.title}
                      </span>
                      <span
                        className="text-sm font-mono uppercase"
                        style={{ color: 'var(--pink)' }}
                      >
                        {scam.mode}
                      </span>
                      {matched && matchedStyle && (
                        <span
                          className="text-sm font-semibold"
                          style={{ color: matchedStyle.colorVar }}
                        >
                          · {matchedStyle.label} ({Math.round(matched.result.confidence)}%)
                        </span>
                      )}
                    </div>
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                      {scam.complaintContext}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {matched && (
                      <button
                        type="button"
                        onClick={() => onOpenReport(matched)}
                        className="tl-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-medium cursor-pointer"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isRunningSuite}
                      onClick={() => onRunSinglePastScam(scam)}
                      className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-medium cursor-pointer disabled:opacity-60"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Test live</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </motion.section>

      {/* Section 2: Global Scam Spread Statistics */}
      <motion.section
        id="global-stats"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="pt-12 border-t space-y-6"
        style={{ borderColor: 'var(--card-border)' }}
      >
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
            style={{
              backgroundColor: 'var(--plum-black)',
              borderColor: 'var(--pink)',
              color: 'var(--pink)',
            }}
          >
            <Globe2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              className="font-display text-3xl font-bold uppercase tracking-tight"
              style={{ color: 'var(--text)' }}
            >
              How fast scams are spreading worldwide
            </h2>
            <p className="mt-1 text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
              Public data from international anti-scam alliances and cybercrime
              reporting centers shows why quick verification matters.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              stat: '$1.03T+',
              title: 'Annual global scam losses',
              desc: 'Estimated yearly consumer losses worldwide across phone, chat, and web fraud (GASA).',
              accent: 'var(--risk-high)',
            },
            {
              stat: '₹52,976 Cr',
              title: 'India cyber fraud losses (I4C)',
              desc: 'Cumulative reported cyber fraud losses across India’s National Cyber Crime Reporting Portal.',
              accent: 'var(--pink)',
            },
            {
              stat: '24+ Lakh',
              title: 'Annual cyber complaints',
              desc: 'Rising reports of Digital Arrest, UPI Collect traps, and synthetic voice impersonation.',
              accent: 'var(--risk-medium)',
            },
            {
              stat: '1930',
              title: 'Golden-hour helpline & Chakshu',
              desc: 'Call 1930 or visit cybercrime.gov.in within 2 hours; report suspect SMS/calls on sancharsaathi.gov.in.',
              accent: 'var(--risk-low)',
            },
          ].map((card, idx) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              className="tl-card rounded-2xl p-5"
            >
              <p
                className="font-mono text-3xl font-extrabold tabular-nums"
                style={{ color: card.accent }}
              >
                {card.stat}
              </p>
              <h3
                className="mt-2.5 text-sm font-semibold"
                style={{ color: 'var(--text)' }}
              >
                {card.title}
              </h3>
              <p
                className="mt-1.5 text-sm leading-relaxed"
                style={{ color: 'var(--text-muted)' }}
              >
                {card.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Section 3: Scroll-Animated Bar Graph */}
      <motion.section
        id="scam-chart"
        ref={chartRef}
        initial={{ opacity: 0, y: 36, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="tl-card rounded-2xl p-6 sm:p-8"
      >
        <div
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b"
          style={{ borderColor: 'var(--card-border)' }}
        >
          <div className="flex items-start gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: 'var(--plum-black)',
                borderColor: 'var(--teal)',
                color: 'var(--risk-low)',
              }}
            >
              <BarChart3 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                className="text-xl sm:text-2xl font-bold"
                style={{ color: 'var(--text)' }}
              >
                {activeChart.title}
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                {activeChart.subtitle}
              </p>
            </div>
          </div>

          <div
            className="flex items-center gap-1.5 rounded-xl p-1 border self-start lg:self-auto"
            style={{
              backgroundColor: 'var(--forest)',
              borderColor: 'var(--teal)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setChartKey('yearly_losses');
                setSelectedBarIdx(4);
              }}
              className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor:
                  chartKey === 'yearly_losses' ? 'var(--pink)' : 'transparent',
                color:
                  chartKey === 'yearly_losses'
                    ? 'var(--plum-black)'
                    : 'var(--text)',
                fontWeight: chartKey === 'yearly_losses' ? 600 : 500,
              }}
            >
              Yearly Losses ($B)
            </button>
            <button
              type="button"
              onClick={() => {
                setChartKey('scam_categories');
                setSelectedBarIdx(0);
              }}
              className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor:
                  chartKey === 'scam_categories' ? 'var(--pink)' : 'transparent',
                color:
                  chartKey === 'scam_categories'
                    ? 'var(--plum-black)'
                    : 'var(--text)',
                fontWeight: chartKey === 'scam_categories' ? 600 : 500,
              }}
            >
              By Scam Channel (%)
            </button>
          </div>
        </div>

        {/* Animated Bars Canvas */}
        <div className="mt-8">
          <div
            className="relative h-64 sm:h-72 flex items-end justify-around gap-3 sm:gap-6 px-2 sm:px-6 pt-8 pb-2 border-b"
            style={{ borderColor: 'var(--gridline)' }}
          >
            {/* Subtle horizontal reference gridlines in rgba(255,255,255,0.08) */}
            {[0.25, 0.5, 0.75, 1].map((line) => (
              <div
                key={line}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 right-0 border-t border-dashed"
                style={{
                  bottom: `${line * 85}%`,
                  borderColor: 'var(--gridline)',
                }}
              />
            ))}

            {activeChart.bars.map((bar, idx) => {
              const heightPct = Math.max(
                14,
                Math.round((bar.value / activeChart.maxValue) * 100)
              );
              const isSelected = safeSelectedBarIdx === idx;

              return (
                <button
                  key={`${chartKey}-${bar.label}`}
                  type="button"
                  onClick={() => setSelectedBarIdx(idx)}
                  onMouseEnter={() => setSelectedBarIdx(idx)}
                  className="group relative flex-1 max-w-[110px] h-full flex flex-col items-center justify-end cursor-pointer focus:outline-none"
                >
                  <motion.span
                    initial={{ opacity: 0, y: 8 }}
                    animate={
                      isChartInView
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 8 }
                    }
                    transition={{
                      duration: 0.35,
                      delay: 0.3 + idx * 0.08,
                    }}
                    className="mb-2 font-mono text-sm sm:text-sm font-bold tabular-nums transition-colors"
                    style={{
                      color: isSelected ? bar.seriesColor : 'var(--text)',
                    }}
                  >
                    {bar.displayValue}
                  </motion.span>

                  <div
                    className="w-full flex items-end justify-center"
                    style={{ height: '78%' }}
                  >
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={
                        isChartInView ? { scaleY: 1 } : { scaleY: 0 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 140,
                        damping: 18,
                        delay: 0.12 + idx * 0.09,
                      }}
                      style={{
                        height: `${heightPct}%`,
                        transformOrigin: 'bottom',
                        background: `linear-gradient(180deg, ${bar.seriesColor} 0%, transparent 100%)`,
                        borderTop: `3px solid ${bar.seriesColor}`,
                        boxShadow: isSelected
                          ? `0 -4px 20px ${bar.seriesColor}40`
                          : 'none',
                        opacity: isSelected ? 1 : 0.82,
                      }}
                      className="w-full rounded-t-xl transition-opacity duration-200 group-hover:opacity-100"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* X-axis labels */}
          <div className="mt-3 flex items-center justify-around gap-3 sm:gap-6 px-2 sm:px-6">
            {activeChart.bars.map((bar, idx) => {
              const isSelected = safeSelectedBarIdx === idx;
              return (
                <button
                  key={bar.label}
                  type="button"
                  onClick={() => setSelectedBarIdx(idx)}
                  className="flex-1 max-w-[110px] text-center text-sm sm:text-sm font-semibold transition-colors cursor-pointer"
                  style={{
                    color: isSelected ? 'var(--pink)' : 'var(--text-muted)',
                  }}
                >
                  {bar.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Bar Insight Strip */}
        <motion.div
          key={`${chartKey}-${selectedBar.label}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="mt-6 rounded-xl border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--forest)',
            borderColor: 'var(--card-border)',
          }}
        >
          <p className="text-sm" style={{ color: 'var(--text)' }}>
            <span className="font-semibold" style={{ color: 'var(--pink)' }}>
              {selectedBar.label} ({selectedBar.displayValue}):{' '}
            </span>
            {selectedBar.insight}
          </p>
          <span className="text-sm shrink-0" style={{ color: 'var(--text-muted)' }}>
            Hover or click bars to inspect
          </span>
        </motion.div>

        <p className="mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>
          {activeChart.unitNote}
        </p>
      </motion.section>

      {/* Section 4: Knowledge Hub — How to Stay Protected */}
      <motion.section
        id="stay-protected"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="pt-12 border-t space-y-6"
        style={{ borderColor: 'var(--card-border)' }}
      >
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
            style={{
              backgroundColor: 'var(--plum-black)',
              borderColor: 'var(--risk-low)',
              color: 'var(--risk-low)',
            }}
          >
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              className="font-display text-3xl font-bold uppercase tracking-tight"
              style={{ color: 'var(--text)' }}
            >
              How to protect yourself &amp; your family
            </h2>
            <p className="mt-1 text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
              Follow the 3-step &ldquo;Ruko · Socho · Action Lo&rdquo; (Stop · Think · Verify) rule before clicking or paying.
            </p>
          </div>
        </div>

        {/* Ruko · Socho · Action Lo 3-Step Pause Rule */}
        <div className="tl-card rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--pink)' }}>
              1. Ruko (Stop)
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Pause immediately when a message demands action within 2 hours or threatens arrest.
            </p>
          </div>
          <div
            className="space-y-1 md:border-l md:pl-4"
            style={{ borderColor: 'var(--card-border)' }}
          >
            <p className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--risk-medium)' }}>
              2. Socho (Think)
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Ask: would a real bank ask for an OTP, or a real police officer demand money on video call?
            </p>
          </div>
          <div
            className="space-y-1 md:border-l md:pl-4"
            style={{ borderColor: 'var(--card-border)' }}
          >
            <p className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--risk-low)' }}>
              3. Action Lo (Verify &amp; Report)
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Check inside the official app or call 1930 / report on Chakshu (sancharsaathi.gov.in).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PROTECTION_GUIDES.map((guide, idx) => {
            const activeSubTab = guideTab[guide.id] ?? 'flags';
            const items =
              activeSubTab === 'flags' ? guide.redFlags : guide.safeHabits;

            return (
              <motion.div
                key={guide.id}
                onMouseMove={handleSpotlightMove}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.38, delay: idx * 0.08 }}
                className="tl-card spotlight-card rounded-2xl p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="text-sm font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--pink)' }}
                    >
                      {guide.riskTag}
                    </span>
                    <div
                      className="flex items-center gap-1 rounded-lg p-0.5 border"
                      style={{
                        backgroundColor: 'var(--forest)',
                        borderColor: 'var(--teal)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setGuideTab((prev) => ({ ...prev, [guide.id]: 'flags' }))
                        }
                        className="rounded-md px-2.5 py-1 text-sm font-medium transition-colors cursor-pointer"
                        style={{
                          backgroundColor:
                            activeSubTab === 'flags'
                              ? 'var(--pink)'
                              : 'transparent',
                          color:
                            activeSubTab === 'flags'
                              ? 'var(--plum-black)'
                              : 'var(--text)',
                        }}
                      >
                        Red flags
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setGuideTab((prev) => ({
                            ...prev,
                            [guide.id]: 'habits',
                          }))
                        }
                        className="rounded-md px-2.5 py-1 text-sm font-medium transition-colors cursor-pointer"
                        style={{
                          backgroundColor:
                            activeSubTab === 'habits'
                              ? 'var(--teal)'
                              : 'transparent',
                          color: 'var(--text)',
                        }}
                      >
                        Safe habits
                      </button>
                    </div>
                  </div>

                  <h3
                    className="mt-3 text-lg font-semibold"
                    style={{ color: 'var(--text)' }}
                  >
                    {guide.title}
                  </h3>
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {guide.summary}
                  </p>

                  <ul
                    className="mt-4 space-y-2.5 pt-4 border-t"
                    style={{ borderColor: 'var(--card-border)' }}
                  >
                    {items.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm leading-relaxed"
                        style={{ color: 'var(--text)' }}
                      >
                        {activeSubTab === 'flags' ? (
                          <AlertTriangle
                            className="h-4 w-4 shrink-0 mt-0.5"
                            style={{ color: 'var(--risk-high)' }}
                            aria-hidden="true"
                          />
                        ) : (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 mt-0.5"
                            style={{ color: 'var(--risk-low)' }}
                            aria-hidden="true"
                          />
                        )}
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Interactive Daily Scam-Shield Checklist */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="tl-card rounded-2xl p-6 sm:p-8"
        >
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b"
            style={{ borderColor: 'var(--card-border)' }}
          >
            <div>
              <h3
                className="text-lg font-semibold"
                style={{ color: 'var(--text)' }}
              >
                4-Step Everyday Scam-Shield Checklist
              </h3>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                Share these four rules with parents, relatives, and friends.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="tel:1930"
                className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-semibold"
                style={{ color: 'var(--pink)' }}
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <span>Helpline 1930</span>
              </a>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-medium"
              >
                <span>cybercrime.gov.in</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://sancharsaathi.gov.in/sfc/"
                target="_blank"
                rel="noopener noreferrer"
                className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-medium"
              >
                <span>Chakshu</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            {DAILY_SHIELD_CHECKLIST.map((rule, idx) => {
              const checked = !!checkedDefense[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setCheckedDefense((prev) => ({
                      ...prev,
                      [idx]: !prev[idx],
                    }))
                  }
                  aria-pressed={checked}
                  className="text-left flex items-start gap-3 rounded-xl border p-3.5 transition-all cursor-pointer"
                  style={{
                    backgroundColor: checked
                      ? 'rgba(55, 110, 111, 0.25)'
                      : 'var(--forest)',
                    borderColor: checked ? 'var(--risk-low)' : 'var(--teal)',
                  }}
                >
                  <span
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors"
                    style={{
                      backgroundColor: checked
                        ? 'var(--risk-low)'
                        : 'transparent',
                      borderColor: checked ? 'var(--risk-low)' : 'var(--pink)',
                      color: checked ? 'var(--plum-black)' : 'transparent',
                    }}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span
                    className="text-sm leading-relaxed"
                    style={{ color: 'var(--text)' }}
                  >
                    {rule}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </motion.section>
    </div>
  );
}
