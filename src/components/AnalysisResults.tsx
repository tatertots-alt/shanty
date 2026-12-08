import { useEffect, useState, MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Flag,
  Globe,
  Info,
  Languages,
  Loader2,
  MessageSquareReply,
  PhoneCall,
  SearchCheck,
  ShieldAlert,
} from 'lucide-react';
import {
  AnalysisResult,
  InputMode,
  LanguageCode,
  Severity,
  WebVerificationResult,
} from '../types/analysis';
import { RiskGauge } from './RiskGauge';
import { HighlightedMessage } from './HighlightedMessage';

interface AnalysisResultsProps {
  result: AnalysisResult;
  mode: InputMode;
  originalText: string;
  originalQuery: string;
  language: LanguageCode;
  isTranslating: boolean;
  onChangeLanguage: (lang: LanguageCode) => void;
  onNotify: (message: string) => void;
  onSpikeDetected?: (retryAfterSeconds: number, reason?: string) => void;
  onServerHealthy?: () => void;
}

const LANGUAGES: Array<{ code: LanguageCode; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'mr', label: 'मराठी' },
];

const SEVERITY_CONFIG: Record<
  Severity,
  { label: string; colorVar: string; Icon: typeof AlertCircle }
> = {
  HIGH: {
    label: 'High',
    colorVar: 'var(--risk-high)',
    Icon: ShieldAlert,
  },
  MEDIUM: {
    label: 'Medium',
    colorVar: 'var(--risk-medium)',
    Icon: AlertTriangle,
  },
  LOW: {
    label: 'Low',
    colorVar: 'var(--risk-low)',
    Icon: CheckCircle2,
  },
};

function getBarColor(score: number): string {
  if (score >= 70) return 'linear-gradient(90deg, var(--pink), var(--risk-high))';
  if (score >= 40) return 'linear-gradient(90deg, var(--risk-medium), var(--pink))';
  return 'linear-gradient(90deg, var(--teal), var(--risk-low))';
}

function handleDesktopTiltMove(e: MouseEvent<HTMLDivElement>) {
  if (window.matchMedia('(hover: none)').matches) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  e.currentTarget.style.setProperty('--mx', `${x}px`);
  e.currentTarget.style.setProperty('--my', `${y}px`);
}

function isSafeHttpUrl(uri: string): boolean {
  return uri.startsWith('https://') || uri.startsWith('http://');
}

export function AnalysisResults({
  result,
  mode,
  originalText,
  originalQuery,
  language,
  isTranslating,
  onChangeLanguage,
  onNotify,
  onSpikeDetected,
  onServerHealthy,
}: AnalysisResultsProps) {
  const [reported, setReported] = useState(false);
  const [checkedActions, setCheckedActions] = useState<Record<number, boolean>>({});
  const [isVerifyingWeb, setIsVerifyingWeb] = useState(false);
  const [webVerification, setWebVerification] =
    useState<WebVerificationResult | null>(null);

  useEffect(() => {
    setReported(false);
    setCheckedActions({});
    setIsVerifyingWeb(false);
    setWebVerification(null);
  }, [result]);

  const toggleActionDone = (idx: number) => {
    setCheckedActions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleShareWarning = async () => {
    const verdictLabel =
      result.verdict === 'UNCERTAIN' ? 'UNCERTAIN' : `${result.verdict} RISK`;
    const topReasons = result.evidence
      .slice(0, 3)
      .map((item) => `- ${item.title}: ${item.explanation}`)
      .join('\n');

    const summaryText = [
      `TruthLens Check: ${verdictLabel} (${Math.round(result.confidence)}% confidence) — ${result.category}`,
      result.summary,
      topReasons ? `\nKey signs:\n${topReasons}` : '',
      `\nNote: AI-assisted risk estimate. Always verify through official channels.`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      onNotify('Summary copied to clipboard. Ready to share.');
    } catch {
      onNotify('Could not access clipboard automatically.');
    }
  };

  const handleCopySafeReply = async () => {
    const reply =
      result.verdict === 'LOW'
        ? 'Thanks for the update. I will confirm this directly inside the official app or tracking page.'
        : 'I do not share OTPs, PINs, or transfer money over links or calls. I will verify this directly through my official bank or helpline.';
    try {
      await navigator.clipboard.writeText(reply);
      onNotify('Safe reply copied to clipboard.');
    } catch {
      onNotify('Could not access clipboard automatically.');
    }
  };

  const handleVerifyLiveWeb = async () => {
    if (isVerifyingWeb) return;
    setIsVerifyingWeb(true);
    try {
      const response = await fetch('/api/verify-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: originalQuery || result.summary,
          category: result.category,
          language,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 503 || data?.spike) {
          onSpikeDetected?.(
            Number(data?.retryAfterSeconds) || 20,
            typeof data?.error === 'string' ? data.error : undefined
          );
        }
        throw new Error(data?.error || 'Live web verification unavailable.');
      }
      onServerHealthy?.();
      setWebVerification(data as WebVerificationResult);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Live web verification is temporarily unavailable.';
      onNotify(msg);
    } finally {
      setIsVerifyingWeb(false);
    }
  };

  const handleDownloadReport = () => {
    window.print();
  };

  const handleReport = () => {
    setReported(true);
    onNotify(
      'Thank you. Flag logged for this session—for official complaints, visit cybercrime.gov.in or call 1930.'
    );
  };

  const handleCopyIncidentReport = async () => {
    const snippet =
      mode === 'link'
        ? originalQuery
        : mode === 'message'
        ? originalText.slice(0, 280)
        : originalQuery || 'Uploaded screenshot/image';
    const topSigns = result.evidence
      .slice(0, 3)
      .map((item) => `- ${item.title}`)
      .join('\n');
    const incidentText = [
      '=== Cybercrime Incident Pre-Summary (TruthLens) ===',
      `Date/Time: ${new Date().toLocaleString()}`,
      `Category: ${result.category}`,
      `Risk Assessment: ${result.verdict} (${Math.round(result.confidence)}% confidence)`,
      `Summary: ${result.summary}`,
      snippet ? `Suspicious Content: ${snippet}` : '',
      topSigns ? `Key Indicators:\n${topSigns}` : '',
      'Official Reporting: Call 1930 (India Cyber Crime Helpline) or file at https://cybercrime.gov.in',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(incidentText);
      onNotify('Incident summary copied for cybercrime.gov.in / 1930.');
    } catch {
      onNotify('Could not access clipboard automatically.');
    }
  };

  const showEmergencyChannels =
    result.verdict === 'HIGH' || result.verdict === 'MEDIUM';

  return (
    <section aria-label="Analysis results" className="mt-8 space-y-6">
      {/* Print-only header for clean PDF / Paper report */}
      <div className="print-only border-b pb-4 mb-4">
        <h1 className="text-2xl font-bold">TruthLens Risk Assessment Report</h1>
        <p className="text-sm">
          Generated on {new Date().toLocaleString()} · Mode: {mode}
        </p>
      </div>

      {/* Always-visible Verdict Gauge & Summary Card */}
      <motion.div
        onMouseMove={handleDesktopTiltMove}
        whileHover={{ y: -2 }}
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="tl-card tl-glow-border spotlight-card rounded-2xl p-5 sm:p-8"
      >
        {/* Language Toggle Bar */}
        <div
          className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--card-border)' }}
        >
          <div className="inline-flex items-center gap-2 text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
            <Languages className="h-4 w-4" style={{ color: 'var(--pink)' }} aria-hidden="true" />
            <span>Explanation language</span>
            {isTranslating && (
              <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--pink)' }} aria-label="Translating" />
            )}
          </div>

          <div
            role="group"
            aria-label="Select result language"
            className="inline-flex items-center gap-1 rounded-xl p-1 border"
            style={{
              backgroundColor: 'var(--forest)',
              borderColor: 'var(--teal)',
            }}
          >
            {LANGUAGES.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  disabled={isTranslating}
                  onClick={() => onChangeLanguage(lang.code)}
                  className="rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors cursor-pointer min-h-[44px] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                  style={{
                    backgroundColor: active ? 'var(--pink)' : 'transparent',
                    color: active ? 'var(--plum-black)' : 'var(--text)',
                  }}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div
            className="lg:col-span-5 flex justify-center lg:border-r lg:pr-6"
            style={{ borderColor: 'var(--card-border)' }}
          >
            <RiskGauge
              verdict={result.verdict}
              confidence={result.confidence}
              category={result.category}
            />
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
            <div>
              <p
                className="text-sm font-semibold uppercase tracking-[0.12em]"
                style={{ color: 'var(--pink)' }}
              >
                Plain-language assessment
              </p>
              <h2
                className="mt-1.5 text-xl sm:text-2xl font-semibold leading-snug"
                style={{ color: 'var(--text)' }}
              >
                {result.summary}
              </h2>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleShareWarning}
                className="tl-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 min-h-[44px] text-sm font-semibold cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Share warning</span>
              </button>

              <button
                type="button"
                onClick={handleVerifyLiveWeb}
                disabled={isVerifyingWeb}
                className="tl-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 min-h-[44px] text-sm font-medium whitespace-nowrap cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
              >
                {isVerifyingWeb ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Globe className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isVerifyingWeb ? 'Checking web...' : 'Verify on live web'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopySafeReply}
                className="tl-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 min-h-[44px] text-sm font-medium whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
              >
                <MessageSquareReply className="h-4 w-4" aria-hidden="true" />
                <span>Copy safe reply</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadReport}
                className="tl-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 min-h-[44px] text-sm font-medium whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download report</span>
              </button>

              <button
                type="button"
                onClick={handleReport}
                disabled={reported}
                className="tl-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 min-h-[44px] text-sm font-medium whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
              >
                <Flag className="h-4 w-4" aria-hidden="true" />
                <span>{reported ? 'Reported' : 'Report'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Grounded Live Web Verification Result */}
        <AnimatePresence>
          {webVerification && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="mt-6 pt-5 border-t space-y-3"
              style={{ borderColor: 'var(--card-border)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--risk-low)' }}
                >
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {webVerification.isFallback
                      ? 'Official safety references'
                      : 'Live Google Search cross-check'}
                  </span>
                </p>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                {webVerification.summary}
              </p>
              {webVerification.sources.length > 0 && (
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {webVerification.sources
                    .filter((src) => isSafeHttpUrl(src.uri))
                    .map((src) => (
                      <a
                        key={src.uri}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-medium"
                      >
                        <span className="truncate max-w-[260px]">{src.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Highlighted Message (Message mode only) */}
      {mode === 'message' && originalText.trim() && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <HighlightedMessage
            originalText={originalText}
            phrases={result.highlighted_phrases}
          />
        </motion.div>
      )}

      {/* Details + Always-visible "What you should do" */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Always-visible forensic cards */}
        <div className="lg:col-span-7 space-y-4">
          {/* 1. Why we think this */}
          <div className="tl-card rounded-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                style={{
                  backgroundColor: 'var(--plum-black)',
                  borderColor: 'var(--pink)',
                  color: 'var(--pink)',
                }}
              >
                <SearchCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3
                className="text-base font-semibold"
                style={{ color: 'var(--text)' }}
              >
                Why we think this
              </h3>
            </div>

            <div
              className="px-5 pb-5 pt-4 border-t space-y-4"
              style={{ borderColor: 'var(--card-border)' }}
            >
                    {/* Live Domain Infrastructure Forensics (Link mode) */}
                    {result.domain_intel && (
                      <div
                        className="pb-4 border-b space-y-2.5"
                        style={{ borderColor: 'var(--gridline)' }}
                      >
                        <p
                          className="text-sm font-semibold uppercase tracking-wider"
                          style={{ color: 'var(--pink)' }}
                        >
                          Domain &amp; TLS inspection
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <span style={{ color: 'var(--text-muted)' }}>Host</span>
                            <span
                              className="font-mono truncate"
                              style={{ color: 'var(--text)' }}
                            >
                              {result.domain_intel.hostname}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span style={{ color: 'var(--text-muted)' }}>HTTPS / TLS</span>
                            <span
                              className="font-semibold"
                              style={{
                                color:
                                  result.domain_intel.usesHttps &&
                                  result.domain_intel.sslStatus === 'valid'
                                    ? 'var(--risk-low)'
                                    : result.domain_intel.usesHttps
                                    ? 'var(--risk-medium)'
                                    : 'var(--risk-high)',
                              }}
                            >
                              {!result.domain_intel.usesHttps
                                ? 'No (HTTP)'
                                : result.domain_intel.sslStatus === 'valid'
                                ? `Valid${result.domain_intel.sslIssuer ? ` · ${result.domain_intel.sslIssuer}` : ''}`
                                : 'Unverified'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span style={{ color: 'var(--text-muted)' }}>Public DNS</span>
                            <span
                              className="font-semibold"
                              style={{
                                color: result.domain_intel.dnsResolves
                                  ? 'var(--risk-low)'
                                  : 'var(--risk-medium)',
                              }}
                            >
                              {result.domain_intel.dnsResolves ? 'Resolves' : 'Not resolving'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span style={{ color: 'var(--text-muted)' }}>Lookalike / Shortener</span>
                            <span
                              className="font-semibold"
                              style={{
                                color:
                                  result.domain_intel.isHomograph ||
                                  result.domain_intel.isShortener
                                    ? 'var(--risk-medium)'
                                    : 'var(--risk-low)',
                              }}
                            >
                              {result.domain_intel.isHomograph
                                ? 'Homograph detected'
                                : result.domain_intel.isShortener
                                ? 'URL shortener'
                                : 'None'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Client File Header Forensics (Image mode) */}
                    {result.image_forensics && (
                      <div
                        className="pb-4 border-b space-y-2"
                        style={{ borderColor: 'var(--gridline)' }}
                      >
                        <p
                          className="text-sm font-semibold uppercase tracking-wider"
                          style={{ color: 'var(--pink)' }}
                        >
                          Image header forensics
                        </p>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                          <span style={{ color: 'var(--text)' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Size: </span>
                            {result.image_forensics.width}×{result.image_forensics.height}px (
                            {result.image_forensics.format})
                          </span>
                          <span
                            style={{
                              color: result.image_forensics.hasCameraExif
                                ? 'var(--risk-low)'
                                : 'var(--text-muted)',
                            }}
                          >
                            {result.image_forensics.hasCameraExif
                              ? 'Camera EXIF found'
                              : 'No camera EXIF'}
                          </span>
                          {result.image_forensics.aiToolMarkers.length > 0 && (
                            <span
                              className="font-semibold"
                              style={{ color: 'var(--risk-high)' }}
                            >
                              Tags: {result.image_forensics.aiToolMarkers.join(', ')}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Deterministic Rule-Based Forensic Checks (Message / Link) */}
                    {result.rule_audit && result.rule_audit.checks.length > 0 && (
                      <div
                        className="pb-4 border-b space-y-3"
                        style={{ borderColor: 'var(--gridline)' }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p
                            className="text-sm font-semibold uppercase tracking-wider"
                            style={{ color: 'var(--pink)' }}
                          >
                            Rule-based forensic checks
                          </p>
                          <span
                            className="inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-sm font-semibold tabular-nums"
                            style={{
                              backgroundColor: 'var(--plum-black)',
                              borderColor:
                                result.rule_audit.suggestedRisk === 'HIGH'
                                  ? 'var(--risk-high)'
                                  : result.rule_audit.suggestedRisk === 'MEDIUM'
                                  ? 'var(--risk-medium)'
                                  : 'var(--risk-low)',
                              color:
                                result.rule_audit.suggestedRisk === 'HIGH'
                                  ? 'var(--risk-high)'
                                  : result.rule_audit.suggestedRisk === 'MEDIUM'
                                  ? 'var(--risk-medium)'
                                  : 'var(--risk-low)',
                            }}
                          >
                            Rule score: {result.rule_audit.ruleScore}/100
                          </span>
                        </div>
                        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                          {result.rule_audit.summaryLine}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {result.rule_audit.checks.map((chk) => {
                            const statusColor =
                              chk.status === 'flagged'
                                ? 'var(--risk-high)'
                                : chk.status === 'warning'
                                ? 'var(--risk-medium)'
                                : 'var(--risk-low)';
                            const StatusIcon =
                              chk.status === 'flagged'
                                ? ShieldAlert
                                : chk.status === 'warning'
                                ? AlertTriangle
                                : CheckCircle2;
                            return (
                              <div
                                key={chk.id}
                                className="rounded-xl border px-3.5 py-2.5 space-y-1"
                                style={{
                                  backgroundColor: 'var(--plum-black)',
                                  borderColor:
                                    chk.status === 'clear'
                                      ? 'var(--gridline)'
                                      : statusColor,
                                }}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className="inline-flex items-center gap-1.5 text-sm font-semibold"
                                    style={{ color: 'var(--text)' }}
                                  >
                                    <StatusIcon
                                      className="h-4 w-4 shrink-0"
                                      style={{ color: statusColor }}
                                      aria-hidden="true"
                                    />
                                    <span>{chk.label}</span>
                                  </span>
                                  <span
                                    className="text-sm font-semibold capitalize shrink-0"
                                    style={{ color: statusColor }}
                                  >
                                    {chk.status}
                                  </span>
                                </div>
                                <p
                                  className="text-sm leading-snug"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  {chk.detail}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <ul
                      className="divide-y"
                      style={{ borderColor: 'var(--gridline)' }}
                    >
                      {result.evidence.map((item, idx) => {
                        const sev =
                          SEVERITY_CONFIG[item.severity] ?? SEVERITY_CONFIG.MEDIUM;
                        const SevIcon = sev.Icon;
                        return (
                          <motion.li
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.28,
                              delay: idx * 0.06,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="py-3 first:pt-0 last:pb-0"
                            style={{ borderColor: 'var(--gridline)' }}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-3">
                                <SevIcon
                                  className="mt-0.5 h-5 w-5 shrink-0"
                                  style={{ color: sev.colorVar }}
                                  aria-hidden="true"
                                />
                                <div>
                                  <h4
                                    className="text-base font-semibold"
                                    style={{ color: 'var(--text)' }}
                                  >
                                    {item.title}
                                  </h4>
                                  <p
                                    className="mt-1 text-sm leading-relaxed"
                                    style={{ color: 'var(--text-muted)' }}
                                  >
                                    {item.explanation}
                                  </p>
                                </div>
                              </div>
                              <span
                                className="text-sm font-semibold whitespace-nowrap shrink-0"
                                style={{ color: sev.colorVar }}
                              >
                                {sev.label}
                              </span>
                            </div>
                          </motion.li>
                        );
                      })}
                    </ul>
            </div>
          </div>

          {/* 2. Why this score? Signal breakdown */}
          {result.signal_scores && result.signal_scores.length > 0 && (() => {
            const clampedScores = result.signal_scores.map((s) =>
              Math.max(0, Math.min(100, Math.round(s.score)))
            );
            const totalSignalSum = clampedScores.reduce((acc, v) => acc + v, 0);
            return (
              <div className="tl-card rounded-2xl overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                      style={{
                        backgroundColor: 'var(--plum-black)',
                        borderColor: 'var(--teal)',
                        color: 'var(--risk-low)',
                      }}
                    >
                      <Activity className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3
                        className="text-base font-semibold"
                        style={{ color: 'var(--text)' }}
                      >
                        Why this score? Signal breakdown
                      </h3>
                      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                        Relative contribution of each signal to the overall risk estimate
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className="px-5 pb-5 pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5"
                  style={{ borderColor: 'var(--card-border)' }}
                >
                  {result.signal_scores.map((signal, idx) => {
                    const score = clampedScores[idx];
                    const sharePct =
                      totalSignalSum > 0
                        ? Math.round((score / totalSignalSum) * 100)
                        : 0;
                    return (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span
                            className="font-medium truncate"
                            style={{ color: 'var(--text)' }}
                          >
                            {signal.name}
                          </span>
                          <span
                            className="font-mono tabular-nums whitespace-nowrap shrink-0"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {score}/100
                            {totalSignalSum > 0 ? ` · ${sharePct}%` : ''}
                          </span>
                        </div>
                        <div
                          className="h-2.5 w-full overflow-hidden rounded-full"
                          style={{ backgroundColor: 'var(--slate)' }}
                        >
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: score / 100 }}
                            transition={{
                              duration: 0.55,
                              delay: idx * 0.06,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            style={{
                              transformOrigin: 'left',
                              background: getBarColor(score),
                            }}
                            className="h-full w-full rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* 3. Limitations */}
          <div className="tl-card rounded-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                style={{
                  backgroundColor: 'var(--plum-black)',
                  borderColor: 'var(--teal)',
                  color: 'var(--risk-low)',
                }}
              >
                <Info className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3
                className="text-base font-semibold"
                style={{ color: 'var(--text)' }}
              >
                Limitations
              </h3>
            </div>

            <div
              className="px-5 pb-5 pt-3 border-t text-sm leading-relaxed"
              style={{
                borderColor: 'var(--card-border)',
                color: 'var(--text-muted)',
              }}
            >
              {result.limitations}
            </div>
          </div>
        </div>

        {/* Right column: Always-visible "What you should do" */}
        <motion.div
          onMouseMove={handleDesktopTiltMove}
          whileHover={{ y: -2 }}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="tl-card spotlight-card lg:col-span-5 rounded-2xl p-6 flex flex-col justify-between space-y-5"
        >
          <div>
            <div
              className="pb-4 border-b"
              style={{ borderColor: 'var(--card-border)' }}
            >
              <h3
                className="text-lg font-semibold"
                style={{ color: 'var(--text)' }}
              >
                What you should do
              </h3>
              <p className="mt-0.5 text-sm" style={{ color: 'var(--text-muted)' }}>
                Tap any step to mark it done
              </p>
            </div>

            <ol className="mt-4 space-y-2.5">
              {result.recommended_actions.map((action, idx) => {
                const isDone = !!checkedActions[idx];
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => toggleActionDone(idx)}
                      aria-pressed={isDone}
                      className="w-full text-left flex items-start gap-3 rounded-xl border p-3 min-h-[44px] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                      style={{
                        backgroundColor: isDone
                          ? 'rgba(55, 110, 111, 0.22)'
                          : 'transparent',
                        borderColor: isDone
                          ? 'var(--risk-low)'
                          : 'transparent',
                      }}
                    >
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-sm font-semibold tabular-nums transition-colors"
                        style={{
                          backgroundColor: isDone
                            ? 'var(--risk-low)'
                            : 'var(--plum-black)',
                          borderColor: isDone ? 'var(--risk-low)' : 'var(--pink)',
                          color: isDone ? 'var(--plum-black)' : 'var(--pink)',
                        }}
                      >
                        {isDone ? <Check className="h-4 w-4" /> : idx + 1}
                      </span>
                      <span
                        className={`text-sm leading-relaxed ${
                          isDone ? 'line-through' : ''
                        }`}
                        style={{
                          color: isDone ? 'var(--text-muted)' : 'var(--text)',
                        }}
                      >
                        {action}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {(showEmergencyChannels || reported) && (
            <div
              className="no-print pt-4 border-t space-y-2.5"
              style={{ borderColor: 'var(--card-border)' }}
            >
              <p
                className="text-sm font-semibold uppercase tracking-wider"
                style={{ color: 'var(--pink)' }}
              >
                Report this scam (India)
              </p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Golden-hour tip: Call 1930 immediately if money was sent or banking details were shared.
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="tel:1930"
                  className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-semibold"
                >
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  <span>Call 1930</span>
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
                  <span>Chakshu (SMS/Call)</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyIncidentReport}
                  className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-medium cursor-pointer"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy incident summary</span>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Mandatory Visible Disclaimer */}
      <div
        className="tl-card rounded-xl px-4 py-3 text-center text-sm"
        style={{ color: 'var(--text-muted)' }}
      >
        TruthLens gives an AI-assisted risk estimate, not a final verdict. Always
        verify through official channels.
      </div>
    </section>
  );
}
