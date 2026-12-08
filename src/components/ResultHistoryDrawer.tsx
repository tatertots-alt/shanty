import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  HelpCircle,
  History,
  Image as ImageIcon,
  Link2,
  MessageSquareText,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { InputMode, TestRecord, Verdict } from '../types/analysis';

interface ResultHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  records: TestRecord[];
  onSelectRecord: (record: TestRecord) => void;
  onClearHistory: () => void;
  onViewAllStats: () => void;
}

function getModeIcon(mode: InputMode) {
  if (mode === 'message') return MessageSquareText;
  if (mode === 'link') return Link2;
  return ImageIcon;
}

function getVerdictMeta(verdict: Verdict) {
  if (verdict === 'HIGH') {
    return { label: 'HIGH RISK', color: 'var(--risk-high)', Icon: ShieldAlert };
  }
  if (verdict === 'MEDIUM') {
    return {
      label: 'MEDIUM RISK',
      color: 'var(--risk-medium)',
      Icon: AlertTriangle,
    };
  }
  if (verdict === 'LOW') {
    return { label: 'LOW RISK', color: 'var(--risk-low)', Icon: ShieldCheck };
  }
  return {
    label: 'UNCERTAIN',
    color: 'var(--risk-uncertain)',
    Icon: HelpCircle,
  };
}

export function ResultHistoryDrawer({
  isOpen,
  onClose,
  records,
  onSelectRecord,
  onClearHistory,
  onViewAllStats,
}: ResultHistoryDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const visibleRecords = records.slice(0, 37);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Recent check history"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0"
            style={{ backgroundColor: 'rgba(15, 23, 28, 0.72)' }}
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l p-5 sm:p-6 pb-safe"
            style={{
              backgroundColor: 'var(--forest)',
              borderColor: 'var(--card-border)',
              boxShadow: '-16px 0 40px rgba(46, 21, 27, 0.5)',
            }}
          >
            <div
              className="flex items-center justify-between gap-3 pb-4 border-b"
              style={{ borderColor: 'var(--card-border)' }}
            >
              <div className="flex items-center gap-2.5">
                <History
                  className="h-5 w-5"
                  style={{ color: 'var(--pink)' }}
                  aria-hidden="true"
                />
                <div>
                  <h2
                    className="text-lg font-bold"
                    style={{ color: 'var(--text)' }}
                  >
                    Session history
                  </h2>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    {records.length === 0
                      ? 'No recorded checks yet'
                      : `Showing ${visibleRecords.length} of ${records.length} recorded checks`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {records.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearHistory}
                    aria-label="Clear session history"
                    className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close history drawer"
                  className="tl-btn-secondary flex h-11 w-11 items-center justify-center rounded-xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto space-y-3 pr-1">
              {visibleRecords.length === 0 ? (
                <div
                  className="rounded-xl border p-6 text-center text-sm"
                  style={{
                    backgroundColor: 'rgba(47, 68, 84, 0.35)',
                    borderColor: 'var(--card-border)',
                    color: 'var(--text-muted)',
                  }}
                >
                  Run any check to view your recorded results right here.
                </div>
              ) : (
                visibleRecords.map((item) => {
                  const ModeIcon = getModeIcon(item.mode);
                  const vMeta = getVerdictMeta(item.result.verdict);
                  const VIcon = vMeta.Icon;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectRecord(item);
                        onClose();
                      }}
                      className="w-full text-left rounded-xl border p-4 transition-colors cursor-pointer hover:border-[var(--pink)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                      style={{
                        backgroundColor: 'rgba(47, 68, 84, 0.4)',
                        borderColor: 'var(--teal)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 text-sm font-medium capitalize"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <ModeIcon
                            className="h-4 w-4"
                            style={{ color: 'var(--pink)' }}
                            aria-hidden="true"
                          />
                          <span>
                            {item.testNumber ? `#${item.testNumber} · ` : ''}
                            {item.mode}
                          </span>
                        </span>

                        <span
                          className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-sm font-bold"
                          style={{
                            backgroundColor: 'var(--plum-black)',
                            borderColor: vMeta.color,
                            color: vMeta.color,
                          }}
                        >
                          <VIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{vMeta.label}</span>
                        </span>
                      </div>

                      <p
                        className="mt-2 text-sm font-semibold line-clamp-1"
                        style={{ color: 'var(--text)' }}
                      >
                        {item.title ? `${item.title} — ${item.result.category}` : item.result.category}
                      </p>
                      <p
                        className="mt-1 text-sm font-mono truncate"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {item.label}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between text-sm">
                        <span
                          className="font-mono tabular-nums"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {Math.round(item.result.confidence)}% conf.
                          {item.result.rule_audit
                            ? ` · rule ${item.result.rule_audit.ruleScore}`
                            : ''}
                          {item.durationMs
                            ? ` · ${(item.durationMs / 1000).toFixed(1)}s`
                            : ''}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 font-semibold"
                          style={{ color: 'var(--pink)' }}
                        >
                          Open <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div
              className="mt-4 pt-4 border-t"
              style={{ borderColor: 'var(--card-border)' }}
            >
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewAllStats();
                }}
                className="tl-btn-primary w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold cursor-pointer"
              >
                <span>Open Tests &amp; Global Stats</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
