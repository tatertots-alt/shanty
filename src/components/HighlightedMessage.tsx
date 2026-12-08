import { CSSProperties, useState } from 'react';
import { HighlightedPhrase, HighlightType } from '../types/analysis';

interface HighlightedMessageProps {
  originalText: string;
  phrases: HighlightedPhrase[];
}

// Message phrase highlights:
// urgency = sand (#E3B778), OTP request = pink (--pink), threat = strong pink (#E85D7F),
// impersonation = teal (--teal), link = light teal underline (#4FA3A0)
const HIGHLIGHT_STYLES: Record<
  HighlightType,
  {
    label: string;
    swatchColor: string;
    baseStyle: CSSProperties;
    activeStyle: CSSProperties;
  }
> = {
  urgency: {
    label: 'Urgency',
    swatchColor: 'var(--risk-medium)',
    baseStyle: {
      backgroundColor: 'rgba(227, 183, 120, 0.2)',
      color: 'var(--text)',
      borderBottom: '2px solid var(--risk-medium)',
    },
    activeStyle: {
      backgroundColor: 'rgba(227, 183, 120, 0.36)',
      color: 'var(--text)',
      borderBottom: '2px solid var(--risk-medium)',
      boxShadow: '0 0 0 2px rgba(227, 183, 120, 0.35)',
    },
  },
  otp_request: {
    label: 'OTP / Payment',
    swatchColor: 'var(--pink)',
    baseStyle: {
      backgroundColor: 'rgba(218, 123, 147, 0.24)',
      color: 'var(--text)',
      borderBottom: '2px solid var(--pink)',
    },
    activeStyle: {
      backgroundColor: 'rgba(218, 123, 147, 0.42)',
      color: 'var(--text)',
      borderBottom: '2px solid var(--pink)',
      boxShadow: '0 0 0 2px rgba(218, 123, 147, 0.4)',
    },
  },
  threat: {
    label: 'Threat',
    swatchColor: 'var(--risk-high)',
    baseStyle: {
      backgroundColor: 'rgba(232, 93, 127, 0.26)',
      color: 'var(--text)',
      borderBottom: '2px solid var(--risk-high)',
    },
    activeStyle: {
      backgroundColor: 'rgba(232, 93, 127, 0.45)',
      color: 'var(--text)',
      borderBottom: '2px solid var(--risk-high)',
      boxShadow: '0 0 0 2px rgba(232, 93, 127, 0.45)',
    },
  },
  impersonation: {
    label: 'Impersonation',
    swatchColor: 'var(--teal)',
    baseStyle: {
      backgroundColor: 'rgba(55, 110, 111, 0.45)',
      color: 'var(--text)',
      borderBottom: '2px solid var(--teal)',
    },
    activeStyle: {
      backgroundColor: 'rgba(55, 110, 111, 0.72)',
      color: 'var(--text)',
      borderBottom: '2px solid var(--risk-low)',
      boxShadow: '0 0 0 2px rgba(55, 110, 111, 0.5)',
    },
  },
  link: {
    label: 'Suspicious link',
    swatchColor: 'var(--risk-low)',
    baseStyle: {
      backgroundColor: 'rgba(79, 163, 160, 0.14)',
      color: 'var(--text)',
      borderBottom: '2px solid var(--risk-low)',
      textDecoration: 'underline',
      textDecorationColor: 'var(--risk-low)',
      textUnderlineOffset: '3px',
    },
    activeStyle: {
      backgroundColor: 'rgba(79, 163, 160, 0.3)',
      color: 'var(--text)',
      borderBottom: '2px solid var(--risk-low)',
      textDecoration: 'underline',
      textDecorationColor: 'var(--risk-low)',
      textUnderlineOffset: '3px',
      boxShadow: '0 0 0 2px rgba(79, 163, 160, 0.4)',
    },
  },
  offer: {
    label: 'Too-good offer',
    swatchColor: 'var(--risk-medium)',
    baseStyle: {
      backgroundColor: 'rgba(227, 183, 120, 0.18)',
      color: 'var(--text)',
      borderBottom: '2px dashed var(--risk-medium)',
    },
    activeStyle: {
      backgroundColor: 'rgba(227, 183, 120, 0.34)',
      color: 'var(--text)',
      borderBottom: '2px solid var(--risk-medium)',
      boxShadow: '0 0 0 2px rgba(227, 183, 120, 0.35)',
    },
  },
};

interface TextSegment {
  text: string;
  type?: HighlightType;
}

function buildHighlightedSegments(
  source: string,
  phrases: HighlightedPhrase[]
): TextSegment[] {
  if (!phrases || phrases.length === 0) {
    return [{ text: source }];
  }

  const lowerSource = source.toLowerCase();
  const spans: Array<{ start: number; end: number; type: HighlightType }> = [];

  for (const item of phrases) {
    const needle = item.text?.trim();
    if (!needle) continue;

    let searchStart = 0;
    const lowerNeedle = needle.toLowerCase();
    while (searchStart < lowerSource.length) {
      const idx = lowerSource.indexOf(lowerNeedle, searchStart);
      if (idx === -1) break;
      const end = idx + needle.length;
      const overlaps = spans.some(
        (existing) => idx < existing.end && end > existing.start
      );
      if (!overlaps) {
        spans.push({ start: idx, end, type: item.type });
      }
      searchStart = end;
    }
  }

  if (spans.length === 0) {
    return [{ text: source }];
  }

  spans.sort((a, b) => a.start - b.start);

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const span of spans) {
    if (span.start > cursor) {
      segments.push({ text: source.slice(cursor, span.start) });
    }
    segments.push({
      text: source.slice(span.start, span.end),
      type: span.type,
    });
    cursor = span.end;
  }

  if (cursor < source.length) {
    segments.push({ text: source.slice(cursor) });
  }

  return segments;
}

export function HighlightedMessage({
  originalText,
  phrases,
}: HighlightedMessageProps) {
  const [focusedType, setFocusedType] = useState<HighlightType | null>(null);

  const segments = buildHighlightedSegments(originalText, phrases);
  const usedTypes = Array.from(
    new Set(segments.filter((s) => s.type).map((s) => s.type as HighlightType))
  );

  return (
    <div className="tl-card rounded-2xl p-5 sm:p-6">
      <div
        className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
        style={{ borderColor: 'var(--card-border)' }}
      >
        <div>
          <h3 className="text-base font-semibold" style={{ color: 'var(--text)' }}>
            Suspicious phrases detected
          </h3>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--text-muted)' }}>
            {usedTypes.length > 0
              ? 'Click any signal filter below to isolate those phrases in the text.'
              : 'No specific high-risk phrases were flagged in this text.'}
          </p>
        </div>

        {usedTypes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {usedTypes.map((type) => {
              const style = HIGHLIGHT_STYLES[type];
              const isSelected = focusedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() =>
                    setFocusedType((prev) => (prev === type ? null : type))
                  }
                  aria-pressed={isSelected}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 min-h-[44px] font-medium transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--plum-black)'
                      : 'var(--forest)',
                    borderColor: isSelected ? style.swatchColor : 'var(--teal)',
                    color: 'var(--text)',
                  }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-xs"
                    style={{ backgroundColor: style.swatchColor }}
                    aria-hidden="true"
                  />
                  <span>{style.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <p
        className="mt-4 whitespace-pre-wrap break-words text-[15px] leading-relaxed"
        style={{ color: 'var(--text)' }}
      >
        {segments.map((segment, index) => {
          if (!segment.type) {
            return (
              <span
                key={index}
                className={
                  focusedType ? 'opacity-45 transition-opacity duration-200' : ''
                }
              >
                {segment.text}
              </span>
            );
          }
          const style = HIGHLIGHT_STYLES[segment.type];
          const isFocused = focusedType === segment.type;
          const isDimmed = focusedType !== null && !isFocused;

          return (
            <mark
              key={index}
              title={style.label}
              onClick={() =>
                setFocusedType((prev) =>
                  prev === segment.type ? null : (segment.type ?? null)
                )
              }
              style={isFocused ? style.activeStyle : style.baseStyle}
              className={`cursor-pointer rounded-xs px-1 py-0.5 transition-all duration-200 ${
                isDimmed ? 'opacity-30' : 'opacity-100'
              }`}
            >
              {segment.text}
            </mark>
          );
        })}
      </p>
    </div>
  );
}
