import { useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { History, Menu, RotateCw, X } from 'lucide-react';
import { PageView } from '../types/analysis';

interface HeaderProps {
  currentPage: PageView;
  onNavigatePage: (page: PageView, sectionId?: string) => void;
  testCount: number;
  onRefresh: () => void;
  onOpenHistory: () => void;
}

export function Header({
  currentPage,
  onNavigatePage,
  testCount,
  onRefresh,
  onOpenHistory,
}: HeaderProps) {
  const [spinCount, setSpinCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  const handleRefreshClick = () => {
    setSpinCount((c) => c + 1);
    setMobileMenuOpen(false);
    onRefresh();
  };

  const handleMobileNav = (page: PageView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigatePage(page, sectionId);
  };

  return (
    <header
      className="sticky top-0 z-30 border-b pt-safe"
      style={{
        backgroundColor: 'rgba(28, 51, 52, 0.96)',
        borderColor: 'var(--card-border)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-1.5 sm:gap-4 px-2.5 py-2.5 sm:px-6 sm:py-3">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleMobileNav('analyzer', 'top')}
          className="group flex items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)] rounded-lg min-h-[44px]"
        >
          <div
            className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-transform duration-200 group-hover:scale-105 group-hover:rotate-3"
            style={{
              background:
                'linear-gradient(135deg, rgba(218,123,147,0.22), rgba(55,110,111,0.35))',
              borderColor: 'rgba(218, 123, 147, 0.45)',
              color: 'var(--pink)',
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2.5 4.5 5.8v5.5c0 4.8 3.2 9.1 7.5 10.2 4.3-1.1 7.5-5.4 7.5-10.2V5.8L12 2.5Z" />
              <circle cx="11.5" cy="11" r="3" />
              <path d="m13.8 13.3 2.2 2.2" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span
              className="text-base sm:text-lg font-bold tracking-tight leading-none"
              style={{ color: 'var(--text)' }}
            >
              TruthLens
            </span>
            <span
              className="hidden sm:block mt-1 text-sm leading-none"
              style={{ color: 'var(--text-muted)' }}
            >
              See what&apos;s real. Spot what&apos;s not.
            </span>
          </div>
        </button>

        {/* Desktop Primary Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onNavigatePage('analyzer', 'analyzer')}
            className="whitespace-nowrap shrink-0 cursor-pointer transition-colors pb-0.5 border-b-2 min-h-[44px] inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
            style={{
              color: currentPage === 'analyzer' ? 'var(--pink)' : 'var(--text)',
              borderColor:
                currentPage === 'analyzer' ? 'var(--pink)' : 'transparent',
            }}
          >
            Analyzer
          </button>

          <button
            type="button"
            onClick={() => onNavigatePage('insights', 'top')}
            className="whitespace-nowrap shrink-0 cursor-pointer transition-colors pb-0.5 border-b-2 tabular-nums min-h-[44px] inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
            style={{
              color: currentPage === 'insights' ? 'var(--pink)' : 'var(--text)',
              borderColor:
                currentPage === 'insights' ? 'var(--pink)' : 'transparent',
            }}
          >
            Tests &amp; Stats{testCount > 0 ? ` (${testCount})` : ''}
          </button>

          <button
            type="button"
            onClick={() => onNavigatePage('analyzer', 'about-truthlens')}
            className="whitespace-nowrap shrink-0 cursor-pointer transition-colors pb-0.5 border-b-2 border-transparent hover:text-[var(--pink)] min-h-[44px] inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
            style={{ color: 'var(--text-muted)' }}
          >
            About TruthLens
          </button>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* History Drawer Button (desktop/tablet) */}
          <button
            type="button"
            onClick={onOpenHistory}
            title="View last 5 session checks"
            className="tl-btn-secondary hidden md:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
          >
            <History className="h-4 w-4" aria-hidden="true" />
            <span>History</span>
            {testCount > 0 && (
              <span
                className="font-mono text-sm font-semibold tabular-nums"
                style={{ color: 'var(--pink)' }}
              >
                ({Math.min(testCount, 5)})
              </span>
            )}
          </button>

          {/* Refresh Button (desktop/tablet) */}
          <button
            type="button"
            onClick={handleRefreshClick}
            title="Reset workspace and clear current inputs"
            className="tl-btn-secondary hidden md:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
          >
            <motion.span
              animate={{ rotate: spinCount * 360 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
            </motion.span>
            <span>Refresh</span>
          </button>

          {/* Compact Mobile Menu Toggle (< lg) */}
          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="tl-btn-secondary lg:hidden inline-flex items-center justify-center rounded-xl w-11 h-11 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden overflow-hidden border-t"
            style={{
              backgroundColor: 'var(--forest)',
              borderColor: 'var(--card-border)',
            }}
          >
            <div className="px-4 py-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleMobileNav('analyzer', 'analyzer')}
                className="w-full text-left rounded-xl px-4 py-3 text-sm font-semibold min-h-[44px] cursor-pointer"
                style={{
                  backgroundColor:
                    currentPage === 'analyzer'
                      ? 'var(--plum-black)'
                      : 'transparent',
                  color:
                    currentPage === 'analyzer' ? 'var(--pink)' : 'var(--text)',
                }}
              >
                Analyzer
              </button>

              <button
                type="button"
                onClick={() => handleMobileNav('insights', 'top')}
                className="w-full text-left rounded-xl px-4 py-3 text-sm font-semibold min-h-[44px] cursor-pointer tabular-nums"
                style={{
                  backgroundColor:
                    currentPage === 'insights'
                      ? 'var(--plum-black)'
                      : 'transparent',
                  color:
                    currentPage === 'insights' ? 'var(--pink)' : 'var(--text)',
                }}
              >
                Tests &amp; Stats{testCount > 0 ? ` (${testCount})` : ''}
              </button>

              <button
                type="button"
                onClick={() => handleMobileNav('analyzer', 'about-truthlens')}
                className="w-full text-left rounded-xl px-4 py-3 text-sm font-medium min-h-[44px] cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                About TruthLens
              </button>

              <div className="mt-1 pt-2 border-t flex items-center gap-2" style={{ borderColor: 'var(--card-border)' }}>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenHistory();
                  }}
                  className="tl-btn-secondary flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium cursor-pointer"
                >
                  <History className="h-4 w-4" aria-hidden="true" />
                  <span>
                    History{testCount > 0 ? ` (${Math.min(testCount, 5)})` : ''}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleRefreshClick}
                  className="tl-btn-secondary flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium cursor-pointer"
                >
                  <RotateCw className="h-4 w-4" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll-linked progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{
          scaleX,
          transformOrigin: '0% 50%',
          background: 'linear-gradient(90deg, var(--teal) 0%, var(--pink) 100%)',
        }}
        className="h-[2.5px] w-full"
      />
    </header>
  );
}
