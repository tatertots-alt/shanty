import {
  useEffect,
  useRef,
  useState,
  DragEvent,
  ChangeEvent,
  MouseEvent,
} from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
} from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Clock,
  Copy,
  ExternalLink,
  History,
  Image as ImageIcon,
  Link2,
  Loader2,
  MessageSquareText,
  PhoneCall,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { Header } from './components/Header';
import { IntroSplash } from './components/IntroSplash';
import { HeadlineReveal } from './components/HeadlineReveal';
import { ThreatFeedTicker } from './components/ThreatFeedTicker';
import { PinnedHowItWorks } from './components/PinnedHowItWorks';
import { ResultHistoryDrawer } from './components/ResultHistoryDrawer';
import { AnalysisResults } from './components/AnalysisResults';
import { InfoSections } from './components/InfoSections';
import { ScamInsightsPage } from './components/ScamInsightsPage';
import { InteractiveBackdrop } from './components/InteractiveBackdrop';
import { inspectImageMetadata } from './utils/imageForensics';
import { runLinkRuleChecks, runMessageRuleChecks } from './utils/ruleEngine';
import {
  LINK_EXAMPLES,
  MESSAGE_EXAMPLES,
  PastComplaintScamCase,
  buildSampleHistoryRecords,
} from './data/examplesAndDemos';
import { BENCHMARK_SUITE_37, BenchmarkCase37 } from './data/benchmarkSuite37';
import { RECORDED_37_TESTS } from './data/recorded37Tests';
import {
  AnalysisResult,
  ImageMetaReport,
  InputMode,
  LanguageCode,
  PageView,
  RuleAuditReport,
  ScanPhase,
  TestRecord,
} from './types/analysis';

const LOADING_STEPS = [
  'Reading content',
  'Checking signals',
  'Building explanation',
];

const MAX_FILE_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_MESSAGE_CHARS = 15000;
const MAX_HISTORY_RECORDS = 100;
const STORAGE_KEY = 'truthlens_test_history_v1';
const SEEDED_37_FLAG = 'truthlens_37_benchmark_seeded_v1';

const TABS: Array<{
  id: InputMode;
  label: string;
  Icon: typeof MessageSquareText;
}> = [
  { id: 'message', label: 'Message', Icon: MessageSquareText },
  { id: 'link', label: 'Link', Icon: Link2 },
  { id: 'image', label: 'Image', Icon: ImageIcon },
];

function fileToBase64WithProgress(
  file: File,
  onProgress: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        onProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
      }
    };
    reader.onload = () => {
      onProgress(100);
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Could not read file contents.'));
        return;
      }
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read the selected file.'));
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function handleSpotlightMove(e: MouseEvent<HTMLDivElement>) {
  if (window.matchMedia('(hover: none)').matches) return;
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

function handleMagneticMove(e: MouseEvent<HTMLButtonElement>) {
  if (window.matchMedia('(hover: none)').matches) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
  const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
  e.currentTarget.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
}

function handleMagneticLeave(e: MouseEvent<HTMLButtonElement>) {
  e.currentTarget.style.transform = 'translate3d(0, 0, 0)';
}

function getVerdictColorVar(verdict: AnalysisResult['verdict']): string {
  if (verdict === 'HIGH') return 'var(--risk-high)';
  if (verdict === 'MEDIUM') return 'var(--risk-medium)';
  if (verdict === 'LOW') return 'var(--risk-low)';
  return 'var(--risk-uncertain)';
}

function loadStoredHistory(): TestRecord[] {
  try {
    const seedState = window.localStorage.getItem(SEEDED_37_FLAG);
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const validExisting: TestRecord[] = Array.isArray(parsed)
      ? (parsed as TestRecord[]).filter(
          (item) =>
            item &&
            (item.mode === 'message' ||
              item.mode === 'link' ||
              item.mode === 'image')
        )
      : [];

    if (seedState === 'cleared') {
      return validExisting.slice(0, MAX_HISTORY_RECORDS);
    }

    const existingIds = new Set(validExisting.map((r) => r.id));
    const missingRecorded = RECORDED_37_TESTS.filter(
      (rec) => !existingIds.has(rec.id)
    );
    const merged = [...validExisting, ...missingRecorded].slice(
      0,
      MAX_HISTORY_RECORDS
    );
    window.localStorage.setItem(SEEDED_37_FLAG, 'seeded');
    return merged;
  } catch {
    return [...RECORDED_37_TESTS];
  }
}

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [currentPage, setCurrentPage] = useState<PageView>('analyzer');
  const [mode, setMode] = useState<InputMode>('message');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [isTranslating, setIsTranslating] = useState<boolean>(false);

  const [messageText, setMessageText] = useState<string>('');
  const [linkUrl, setLinkUrl] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageMeta, setImageMeta] = useState<ImageMetaReport | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);

  const [error, setError] = useState<string | null>(null);
  const [offlineRuleFallback, setOfflineRuleFallback] =
    useState<RuleAuditReport | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [baseEnglishResult, setBaseEnglishResult] =
    useState<AnalysisResult | null>(null);
  const [analyzedMode, setAnalyzedMode] = useState<InputMode>('message');
  const [analyzedTextSnapshot, setAnalyzedTextSnapshot] = useState<string>('');
  const [analyzedQuery, setAnalyzedQuery] = useState<string>('');
  const [testHistory, setTestHistory] = useState<TestRecord[]>(loadStoredHistory);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState<boolean>(false);
  const [isRunningSuite, setIsRunningSuite] = useState<boolean>(false);
  const [suiteProgress, setSuiteProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const [spikeUntil, setSpikeUntil] = useState<number>(0);
  const [spikeTotalSeconds, setSpikeTotalSeconds] = useState<number>(20);
  const [spikeRemainingSec, setSpikeRemainingSec] = useState<number>(0);
  const [spikeReason, setSpikeReason] = useState<string | null>(null);
  const [autoRetryOnClear, setAutoRetryOnClear] = useState<boolean>(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState<boolean>(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const resultsAnchorRef = useRef<HTMLDivElement>(null);
  const analyzerSectionRef = useRef<HTMLDivElement>(null);
  const handleAnalyzeRef = useRef<() => void>(() => {});

  const scanPhase: ScanPhase = isLoading
    ? 'scanning'
    : result
    ? 'complete'
    : 'idle';

  const triggerServerSpike = (retryAfterSeconds: number, reason?: string) => {
    const secs = Math.max(5, Math.round(retryAfterSeconds || 20));
    const until = Date.now() + secs * 1000;
    setSpikeTotalSeconds(secs);
    setSpikeUntil(until);
    setSpikeRemainingSec(secs);
    setSpikeReason(
      reason || 'Temporary high demand on the upstream AI server.'
    );
  };

  const clearServerSpike = () => {
    setSpikeUntil(0);
    setSpikeRemainingSec(0);
    setSpikeReason(null);
    setAutoRetryOnClear(false);
  };

  const fetchServerStatus = async (showNotice = false) => {
    setIsCheckingStatus(true);
    try {
      const res = await fetch('/api/server-status');
      if (!res.ok) return;
      const data = (await res.json()) as {
        hasSpike?: boolean;
        remainingSeconds?: number;
        spikeUntil?: number;
        reason?: string | null;
      };
      if (data.hasSpike && (data.remainingSeconds ?? 0) > 0) {
        const secs = Math.max(1, Math.round(data.remainingSeconds ?? 20));
        setSpikeTotalSeconds(secs);
        setSpikeUntil(data.spikeUntil || Date.now() + secs * 1000);
        setSpikeRemainingSec(secs);
        setSpikeReason(
          data.reason || 'Temporary high demand on the upstream AI server.'
        );
        if (showNotice) {
          showToast(`Server demand spike active — retry timer ${secs}s.`);
        }
      } else {
        clearServerSpike();
        if (showNotice) {
          showToast('Server status: Normal — no demand spikes detected.');
        }
      }
    } catch {
      if (showNotice) {
        showToast('Could not reach server status endpoint right now.');
      }
    } finally {
      setIsCheckingStatus(false);
    }
  };

  useEffect(() => {
    fetchServerStatus(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (spikeUntil <= 0) {
      setSpikeRemainingSec(0);
      return;
    }
    const updateTick = () => {
      const rem = Math.max(0, Math.ceil((spikeUntil - Date.now()) / 1000));
      setSpikeRemainingSec(rem);
      if (rem <= 0) {
        setSpikeUntil(0);
        setSpikeReason(null);
        if (autoRetryOnClear) {
          setAutoRetryOnClear(false);
          window.setTimeout(() => {
            handleAnalyzeRef.current();
          }, 80);
        }
      }
    };
    updateTick();
    const id = window.setInterval(updateTick, 1000);
    return () => window.clearInterval(id);
  }, [spikeUntil, autoRetryOnClear]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(testHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [testHistory]);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  useEffect(() => {
    if (!isLoading) return;
    setLoadingStep(0);
    const t1 = window.setTimeout(() => setLoadingStep(1), 550);
    const t2 = window.setTimeout(() => setLoadingStep(2), 1250);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isLoading]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  const handleNavigatePage = (page: PageView, sectionId?: string) => {
    setCurrentPage(page);
    window.setTimeout(() => {
      if (sectionId && sectionId !== 'top') {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 60);
  };

  const clearImage = () => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImageFile(null);
    setImagePreviewUrl(null);
    setImageMeta(null);
    setUploadProgress(0);
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const handleRefresh = () => {
    setError(null);
    setOfflineRuleFallback(null);
    setResult(null);
    setBaseEnglishResult(null);
    setIsLoading(false);
    setMessageText('');
    setLinkUrl('');
    clearImage();
    setAnalyzedTextSnapshot('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      currentPage === 'analyzer'
        ? 'Analyzer cleared and ready for a fresh check.'
        : 'View refreshed.'
    );
  };

  const handleAnalyzeAnother = () => {
    setResult(null);
    setBaseEnglishResult(null);
    setError(null);
    setOfflineRuleFallback(null);
    setMessageText('');
    setLinkUrl('');
    clearImage();
    analyzerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleModeChange = (nextMode: InputMode) => {
    setMode(nextMode);
    setError(null);
    setOfflineRuleFallback(null);
    setIsDragging(false);
  };

  const handlePasteClipboard = async (target: 'message' | 'link') => {
    try {
      const clip = await navigator.clipboard.readText();
      if (!clip.trim()) {
        showToast('Clipboard is empty.');
        return;
      }
      if (target === 'message') setMessageText(clip);
      else setLinkUrl(clip.trim());
      setError(null);
      showToast('Pasted from clipboard.');
    } catch {
      showToast('Clipboard access blocked—please paste directly into the field.');
    }
  };

  const handleSelectImageFile = (file: File | undefined) => {
    setError(null);
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const isImageMime = file.type.startsWith('image/');
    if (!isImageMime || (file.type && !allowed.includes(file.type))) {
      setError('Unsupported image format. Please choose a JPG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('Image is larger than 20 MB. Please upload a smaller image.');
      return;
    }
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setUploadProgress(100);
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    setImageMeta(null);
    inspectImageMetadata(file)
      .then((meta) => setImageMeta(meta))
      .catch(() => setImageMeta(null));
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleSelectImageFile(file);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleSelectImageFile(file);
  };

  const recordTest = (
    itemMode: InputMode,
    textSnapshot: string,
    labelSource: string,
    analysisResult: AnalysisResult
  ) => {
    const cleanLabel =
      labelSource.length > 64 ? `${labelSource.slice(0, 64)}...` : labelSource;
    const entry: TestRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      mode: itemMode,
      label: cleanLabel || analysisResult.category,
      textSnapshot,
      result: analysisResult,
    };
    setTestHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY_RECORDS));
  };

  const handleLoadSampleHistory = () => {
    setTestHistory(buildSampleHistoryRecords());
    showToast('Loaded 3 sample checks into your test log.');
  };

  const handleLoadRecorded37Tests = () => {
    try {
      window.localStorage.setItem(SEEDED_37_FLAG, 'seeded');
    } catch {
      // ignore storage errors
    }
    setTestHistory((prev) => {
      const existingCustom = prev.filter((item) => !item.id.startsWith('bench37-'));
      return [...existingCustom, ...RECORDED_37_TESTS].slice(0, MAX_HISTORY_RECORDS);
    });
    showToast('All 37 recorded benchmark tests restored into history.');
  };

  const analyzePastScamCase = async (
    scam: PastComplaintScamCase | BenchmarkCase37
  ): Promise<TestRecord> => {
    const t0 = Date.now();
    const payload =
      scam.mode === 'message'
        ? { mode: 'message', text: scam.payloadText, language: 'en' }
        : { mode: 'link', url: scam.payloadText, language: 'en' };
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const durationMs = Date.now() - t0;
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error || `Failed test: ${scam.title}`);
    }
    const typedData = data as AnalysisResult;
    const snapshot = scam.mode === 'message' ? scam.payloadText : '';
    const cleanLabel =
      scam.payloadText.length > 64
        ? `${scam.payloadText.slice(0, 64)}...`
        : scam.payloadText;
    const benchCase = 'testNumber' in scam ? scam : null;
    const entry: TestRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      mode: scam.mode,
      label: cleanLabel,
      textSnapshot: snapshot,
      result: typedData,
      ...(benchCase
        ? {
            testNumber: benchCase.testNumber,
            title: benchCase.title,
            complaintContext: benchCase.complaintContext,
            expectedTier: benchCase.expectedTier,
          }
        : { title: scam.title, complaintContext: scam.complaintContext }),
      durationMs,
      httpStatus: response.status,
    };
    setTestHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY_RECORDS));
    return entry;
  };

  const handleRunSinglePastScam = async (
    scam: PastComplaintScamCase | BenchmarkCase37
  ) => {
    if (isRunningSuite) return;
    setIsRunningSuite(true);
    setSuiteProgress({ done: 0, total: 1 });
    try {
      const entry = await analyzePastScamCase(scam);
      setSuiteProgress({ done: 1, total: 1 });
      showToast(
        `${scam.title}: ${entry.result.verdict} (${Math.round(entry.result.confidence)}%)`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Test failed.';
      showToast(msg);
    } finally {
      setIsRunningSuite(false);
      setSuiteProgress(null);
    }
  };

  const handleRunPastScamSuite = async () => {
    if (isRunningSuite) return;
    setIsRunningSuite(true);
    const total = BENCHMARK_SUITE_37.length;
    let done = 0;
    let passed = 0;
    let stopReason: string | null = null;
    setSuiteProgress({ done: 0, total });

    try {
      for (let i = 0; i < BENCHMARK_SUITE_37.length; i += 1) {
        const scam = BENCHMARK_SUITE_37[i];
        try {
          await analyzePastScamCase(scam);
          passed += 1;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Analysis failed.';
          if (
            msg.toLowerCase().includes('quota') ||
            msg.toLowerCase().includes('rate limit')
          ) {
            stopReason = msg;
            done += 1;
            setSuiteProgress({ done, total });
            break;
          }
          stopReason = msg;
        }
        done += 1;
        setSuiteProgress({ done, total });
        if (i < BENCHMARK_SUITE_37.length - 1) {
          await new Promise((resolve) => window.setTimeout(resolve, 400));
        }
      }
      if (passed === total) {
        showToast(`Completed and recorded all ${total} live tests in history.`);
      } else if (passed > 0) {
        showToast(
          `Completed ${passed}/${total} live tests.${stopReason ? ` ${stopReason}` : ''}`
        );
      } else {
        showToast(stopReason || 'Could not complete live tests—check API status.');
      }
    } finally {
      setIsRunningSuite(false);
      setSuiteProgress(null);
    }
  };

  const handleOpenReportFromHistory = (record: TestRecord) => {
    setMode(record.mode);
    if (record.mode === 'message') setMessageText(record.textSnapshot);
    if (record.mode === 'link') setLinkUrl(record.label);
    setAnalyzedMode(record.mode);
    setAnalyzedTextSnapshot(record.textSnapshot);
    setAnalyzedQuery(
      record.mode === 'link'
        ? record.label
        : record.textSnapshot || record.result.category
    );
    setBaseEnglishResult(record.result);
    setResult(record.result);
    setLanguage('en');
    setCurrentPage('analyzer');
    window.setTimeout(() => {
      resultsAnchorRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 120);
  };

  const handleLanguageChange = async (nextLang: LanguageCode) => {
    if (nextLang === language || !result) {
      setLanguage(nextLang);
      return;
    }

    if (nextLang === 'en' && baseEnglishResult) {
      setLanguage('en');
      setResult(baseEnglishResult);
      return;
    }

    const prevLang = language;
    setLanguage(nextLang);
    setIsTranslating(true);
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          result: baseEnglishResult ?? result,
          targetLanguage: nextLang,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 503 || data?.spike) {
          triggerServerSpike(
            Number(data?.retryAfterSeconds) || 20,
            typeof data?.error === 'string' ? data.error : undefined
          );
        }
        throw new Error(data?.error || 'Translation unavailable');
      }
      clearServerSpike();
      const translated = data as AnalysisResult;
      const source = baseEnglishResult ?? result;
      if (source.domain_intel && !translated.domain_intel) {
        translated.domain_intel = source.domain_intel;
      }
      if (source.image_forensics && !translated.image_forensics) {
        translated.image_forensics = source.image_forensics;
      }
      if (source.rule_audit && !translated.rule_audit) {
        translated.rule_audit = source.rule_audit;
      }
      setResult(translated);
    } catch (err: unknown) {
      setLanguage(prevLang);
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not translate this report right now. Please try again.';
      showToast(msg);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleShareQuickFromSticky = async () => {
    if (!result) return;
    const verdictLabel =
      result.verdict === 'UNCERTAIN' ? 'UNCERTAIN' : `${result.verdict} RISK`;
    const summaryText = [
      `TruthLens Check: ${verdictLabel} (${Math.round(result.confidence)}% confidence) — ${result.category}`,
      result.summary,
      `Note: AI-assisted risk estimate. Always verify through official channels.`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      showToast('Summary copied to clipboard. Ready to share.');
    } catch {
      showToast('Could not access clipboard automatically.');
    }
  };

  const handleAnalyze = async () => {
    setError(null);
    setOfflineRuleFallback(null);

    if (mode === 'message') {
      const trimmed = messageText.trim();
      if (!trimmed) {
        setError('Please paste or type a message first, or pick an example below.');
        return;
      }
      if (trimmed.length > MAX_MESSAGE_CHARS) {
        setError(
          `Message is too long (${trimmed.length.toLocaleString()} characters). Please keep it under ${MAX_MESSAGE_CHARS.toLocaleString()} characters.`
        );
        return;
      }
    }
    if (mode === 'link' && !linkUrl.trim()) {
      setError('Please enter a link or URL first, or pick an example below.');
      return;
    }
    if (mode === 'image' && !imageFile) {
      setError('Please upload an image to inspect.');
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (mode === 'message') {
        setOfflineRuleFallback(runMessageRuleChecks(messageText.trim()));
      } else if (mode === 'link') {
        setOfflineRuleFallback(runLinkRuleChecks(linkUrl.trim()));
      }
      setError(
        'You appear to be offline. Reconnect to run full AI inspection; local deterministic checks are shown below.'
      );
      return;
    }

    setIsLoading(true);
    setResult(null);
    setUploadProgress(0);

    const snapshotText = mode === 'message' ? messageText : '';
    const historyLabel =
      mode === 'message'
        ? messageText.trim()
        : mode === 'link'
        ? linkUrl.trim()
        : imageFile?.name ?? 'Image check';

    const querySnapshot =
      mode === 'message'
        ? messageText.trim()
        : mode === 'link'
        ? linkUrl.trim()
        : historyLabel;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45000);

    try {
      let payload: Record<string, string> = { mode, language };
      if (mode === 'message') {
        payload.text = messageText.trim();
      } else if (mode === 'link') {
        payload.url = linkUrl.trim();
      } else if (mode === 'image' && imageFile) {
        const base64 = await fileToBase64WithProgress(imageFile, setUploadProgress);
        payload = {
          mode,
          language,
          fileData: base64,
          mimeType: imageFile.type || 'image/jpeg',
          fileName: imageFile.name,
          ...(imageMeta ? { imageMetadataSummary: imageMeta.summaryNote } : {}),
        };
      }

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const rawText = await response.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      } catch {
        throw new Error('The analyzer returned an unexpected response format. Please retry.');
      }

      if (!response.ok) {
        if (response.status === 503 || data?.spike) {
          triggerServerSpike(
            Number(data?.retryAfterSeconds) || 20,
            typeof data?.error === 'string' ? data.error : undefined
          );
        }
        throw new Error(
          typeof data?.error === 'string' && data.error
            ? data.error
            : 'Live analysis failed.'
        );
      }

      clearServerSpike();
      const typedData = data as unknown as AnalysisResult;
      if (mode === 'image' && imageMeta) {
        typedData.image_forensics = imageMeta;
      }
      setAnalyzedMode(mode);
      setAnalyzedTextSnapshot(snapshotText);
      setAnalyzedQuery(querySnapshot);
      setBaseEnglishResult(language === 'en' ? typedData : null);
      setResult(typedData);
      recordTest(mode, snapshotText, historyLabel, typedData);

      window.setTimeout(() => {
        resultsAnchorRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 100);
    } catch (err: unknown) {
      if (mode === 'message' && messageText.trim()) {
        setOfflineRuleFallback(runMessageRuleChecks(messageText.trim()));
      } else if (mode === 'link' && linkUrl.trim()) {
        setOfflineRuleFallback(runLinkRuleChecks(linkUrl.trim()));
      }

      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const errMsg = isAbort
        ? 'Analysis request timed out after 45 seconds. Check your connection and retry.'
        : err instanceof Error
        ? err.message
        : 'Unable to reach the analyzer right now. Please try again.';
      setError(errMsg);
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };
  handleAnalyzeRef.current = handleAnalyze;

  const showMobileStickyBar =
    currentPage === 'analyzer' && !isLoading && result !== null;

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="top"
        className="relative min-h-[100dvh] overflow-x-clip flex flex-col"
        style={{
          background: 'linear-gradient(180deg, var(--slate) 0%, var(--forest) 100%)',
          color: 'var(--text)',
        }}
      >
        {!introDone && <IntroSplash onFinish={() => setIntroDone(true)} />}

        {/* Simplistic interactive constellation / radar backdrop */}
        <InteractiveBackdrop scanPhase={scanPhase} verdict={result?.verdict} />

        <Header
          currentPage={currentPage}
          onNavigatePage={handleNavigatePage}
          testCount={testHistory.length}
          onRefresh={handleRefresh}
          onOpenHistory={() => setHistoryDrawerOpen(true)}
        />

        {/* Slide-over History Drawer (last 5 checks in session) */}
        <ResultHistoryDrawer
          isOpen={historyDrawerOpen}
          onClose={() => setHistoryDrawerOpen(false)}
          records={testHistory}
          onSelectRecord={handleOpenReportFromHistory}
          onClearHistory={() => {
            try {
              window.localStorage.setItem(SEEDED_37_FLAG, 'cleared');
            } catch {
              // ignore storage errors
            }
            setTestHistory([]);
            setHistoryDrawerOpen(false);
            showToast('Session scan history cleared.');
          }}
          onViewAllStats={() => handleNavigatePage('insights', 'top')}
        />

        <main
          className={`relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-10 sm:px-6 sm:pt-14 ${
            showMobileStickyBar ? 'pb-28 md:pb-16' : 'pb-16'
          }`}
        >
          <AnimatePresence mode="wait">
            {currentPage === 'analyzer' ? (
              <motion.div
                key="page-analyzer"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Hero Headline with staggered letter reveal & decode effect */}
                <section id="analyzer" ref={analyzerSectionRef}>
                  <HeadlineReveal />
                </section>

                {/* Tabbed Input Card */}
                <motion.section
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="mx-auto mt-8 max-w-4xl"
                >
                  <div
                    onMouseMove={handleSpotlightMove}
                    className="tl-card tl-glow-border spotlight-card relative overflow-hidden rounded-2xl p-4 sm:p-6"
                  >

                    {/* Swipeable Mobile Tabs */}
                    <div
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b"
                      style={{ borderColor: 'var(--card-border)' }}
                    >
                      <div
                        role="tablist"
                        aria-label="Content type to analyze"
                        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-xl p-1 border w-full sm:w-auto"
                        style={{
                          backgroundColor: 'var(--forest)',
                          borderColor: 'var(--teal)',
                        }}
                      >
                        {TABS.map(({ id, label, Icon }) => {
                          const active = mode === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => handleModeChange(id)}
                              className="relative flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 min-h-[44px] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                              style={{
                                color: active
                                  ? 'var(--plum-black)'
                                  : 'var(--text)',
                                fontWeight: active ? 600 : 500,
                              }}
                            >
                              {active && (
                                <motion.span
                                  layoutId="activeAnalyzerTab"
                                  transition={{
                                    type: 'spring',
                                    stiffness: 420,
                                    damping: 32,
                                  }}
                                  className="absolute inset-0 rounded-lg"
                                  style={{ backgroundColor: 'var(--pink)' }}
                                />
                              )}
                              <Icon
                                className="relative z-10 h-4 w-4 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="relative z-10">{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Tab Panels */}
                    <div className="mt-5">
                      {mode === 'message' && (
                        <div>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <label
                              htmlFor="message-input"
                              className="text-sm font-medium"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              Paste SMS, WhatsApp, or email text (Ctrl/Cmd + Enter to analyze)
                            </label>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => handlePasteClipboard('message')}
                                className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium cursor-pointer"
                              >
                                <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
                                <span>Paste</span>
                              </button>
                              {messageText && (
                                <button
                                  type="button"
                                  aria-label="Clear message input"
                                  onClick={() => {
                                    setMessageText('');
                                    setError(null);
                                  }}
                                  className="tl-btn-secondary inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 text-sm font-medium cursor-pointer"
                                >
                                  <X className="h-4 w-4" aria-hidden="true" />
                                  <span className="sr-only">Clear</span>
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="relative overflow-hidden rounded-xl">
                            <textarea
                              id="message-input"
                              rows={5}
                              value={messageText}
                              onChange={(e) => {
                                setMessageText(e.target.value);
                                if (error) setError(null);
                              }}
                              onKeyDown={(e) => {
                                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAnalyze();
                                }
                              }}
                              placeholder="Paste a suspicious SMS, WhatsApp forward, email, or call transcript (supports English, Hindi, Marathi, and Hinglish)..."
                              className="tl-input block w-full rounded-xl px-4 py-3.5 text-base resize-y"
                            />
                            {isLoading && (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-xl"
                                style={{
                                  boxShadow:
                                    'inset 0 0 0 1.5px rgba(218, 123, 147, 0.72), inset 0 0 20px rgba(218, 123, 147, 0.14)',
                                }}
                              >
                                <div
                                  className="tl-scan-beam h-[36%] w-full"
                                  style={{
                                    background:
                                      'linear-gradient(180deg, transparent 0%, rgba(218, 123, 147, 0.22) 60%, rgba(79, 163, 160, 0.36) 95%, transparent 100%)',
                                    borderBottom: '2px solid var(--pink)',
                                  }}
                                />
                              </div>
                            )}
                          </div>

                          <div className="mt-1.5 flex items-center justify-between text-sm">
                            <span style={{ color: 'var(--text-muted)' }}>
                              Supports English, Hindi, Marathi &amp; Hinglish
                            </span>
                            <span
                              className="font-mono tabular-nums"
                              style={{
                                color:
                                  messageText.trim().length > MAX_MESSAGE_CHARS
                                    ? 'var(--risk-high)'
                                    : messageText.trim().length > 13500
                                    ? 'var(--risk-medium)'
                                    : 'var(--text-muted)',
                              }}
                            >
                              {messageText.length.toLocaleString()} / {MAX_MESSAGE_CHARS.toLocaleString()}
                            </span>
                          </div>

                          <div className="mt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className="text-sm font-medium mr-1"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                Try an example:
                              </span>
                              {MESSAGE_EXAMPLES.map((preset) => {
                                const tier =
                                  preset.riskTier ?? (preset.isSafe ? 'safe' : 'scam');
                                const dotColor =
                                  tier === 'safe'
                                    ? 'var(--risk-low)'
                                    : tier === 'suspicious'
                                    ? 'var(--risk-medium)'
                                    : 'var(--risk-high)';
                                const badgeColor =
                                  tier === 'safe'
                                    ? 'var(--risk-low)'
                                    : tier === 'suspicious'
                                    ? 'var(--risk-medium)'
                                    : 'var(--pink)';
                                const badgeLabel =
                                  tier === 'safe'
                                    ? 'Safe'
                                    : tier === 'suspicious'
                                    ? 'Suspicious'
                                    : 'Scam';
                                return (
                                  <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() => {
                                      setMessageText(preset.content);
                                      setError(null);
                                      setOfflineRuleFallback(null);
                                    }}
                                    className="tl-btn-secondary inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="h-2 w-2 rounded-full shrink-0"
                                      style={{ backgroundColor: dotColor }}
                                    />
                                    <span>{preset.label}</span>
                                    <span
                                      className="text-sm font-semibold"
                                      style={{ color: badgeColor }}
                                    >
                                      {badgeLabel}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            <motion.button
                              type="button"
                              onMouseMove={handleMagneticMove}
                              onMouseLeave={handleMagneticLeave}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleAnalyze()}
                              disabled={isLoading}
                              className="tl-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                            >
                              {isLoading ? (
                                <Loader2
                                  className="h-4 w-4 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Search className="h-4 w-4" aria-hidden="true" />
                              )}
                              <span>{isLoading ? 'Analyzing...' : 'Analyze'}</span>
                            </motion.button>
                          </div>
                        </div>
                      )}

                      {mode === 'link' && (
                        <div>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <label
                              htmlFor="link-input"
                              className="text-sm font-medium"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              Paste URL or link to inspect
                            </label>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => handlePasteClipboard('link')}
                                className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium cursor-pointer"
                              >
                                <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
                                <span>Paste</span>
                              </button>
                              {linkUrl && (
                                <button
                                  type="button"
                                  aria-label="Clear link input"
                                  onClick={() => {
                                    setLinkUrl('');
                                    setError(null);
                                  }}
                                  className="tl-btn-secondary inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 text-sm font-medium cursor-pointer"
                                >
                                  <X className="h-4 w-4" aria-hidden="true" />
                                  <span className="sr-only">Clear</span>
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1 overflow-hidden rounded-xl">
                              <input
                                id="link-input"
                                type="url"
                                value={linkUrl}
                                onChange={(e) => {
                                  setLinkUrl(e.target.value);
                                  if (error) setError(null);
                                }}
                                onKeyDown={(e) => {
                                  if (
                                    e.key === 'Enter' ||
                                    ((e.ctrlKey || e.metaKey) && e.key === 'Enter')
                                  ) {
                                    e.preventDefault();
                                    handleAnalyze();
                                  }
                                }}
                                placeholder="Paste a suspicious URL (e.g. http://hdfc-secure-kyc.xyz/verify-otp)"
                                className="tl-input block w-full rounded-xl px-4 py-3 font-mono text-sm sm:text-base min-h-[48px]"
                              />
                              {isLoading && (
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-xl"
                                  style={{
                                    boxShadow:
                                      'inset 0 0 0 1.5px rgba(218, 123, 147, 0.72)',
                                  }}
                                >
                                  <div
                                    className="tl-scan-beam h-[55%] w-full"
                                    style={{
                                      background:
                                        'linear-gradient(180deg, transparent 0%, rgba(218, 123, 147, 0.25) 60%, rgba(79, 163, 160, 0.36) 95%, transparent 100%)',
                                      borderBottom: '2px solid var(--pink)',
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                            <motion.button
                              type="button"
                              onMouseMove={handleMagneticMove}
                              onMouseLeave={handleMagneticLeave}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleAnalyze()}
                              disabled={isLoading}
                              className="tl-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                            >
                              {isLoading ? (
                                <Loader2
                                  className="h-4 w-4 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Search className="h-4 w-4" aria-hidden="true" />
                              )}
                              <span>{isLoading ? 'Analyzing...' : 'Analyze'}</span>
                            </motion.button>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            <span
                              className="text-sm font-medium mr-1"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              Try an example:
                            </span>
                            {LINK_EXAMPLES.map((preset) => {
                              const tier =
                                preset.riskTier ?? (preset.isSafe ? 'safe' : 'scam');
                              const dotColor =
                                tier === 'safe'
                                  ? 'var(--risk-low)'
                                  : tier === 'suspicious'
                                  ? 'var(--risk-medium)'
                                  : 'var(--risk-high)';
                              const badgeColor =
                                tier === 'safe'
                                  ? 'var(--risk-low)'
                                  : tier === 'suspicious'
                                  ? 'var(--risk-medium)'
                                  : 'var(--pink)';
                              const badgeLabel =
                                tier === 'safe'
                                  ? 'Safe'
                                  : tier === 'suspicious'
                                  ? 'Suspicious'
                                  : 'Scam';
                              return (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() => {
                                    setLinkUrl(preset.content);
                                    setError(null);
                                    setOfflineRuleFallback(null);
                                  }}
                                  className="tl-btn-secondary inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="h-2 w-2 rounded-full shrink-0"
                                    style={{ backgroundColor: dotColor }}
                                  />
                                  <span>{preset.label}</span>
                                  <span
                                    className="text-sm font-semibold"
                                    style={{ color: badgeColor }}
                                  >
                                    {badgeLabel}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {mode === 'image' && (
                        <div>
                          <input
                            ref={imageInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileInputChange}
                            className="sr-only"
                            id="image-upload-input"
                          />

                          {!imageFile ? (
                            <div
                              onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                              }}
                              onDragLeave={() => setIsDragging(false)}
                              onDrop={handleDrop}
                              onClick={() => imageInputRef.current?.click()}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  imageInputRef.current?.click();
                                }
                              }}
                              className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors cursor-pointer min-h-[160px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pink)]"
                              style={{
                                backgroundColor: isDragging
                                  ? 'rgba(46, 21, 27, 0.55)'
                                  : 'var(--forest)',
                                borderColor: isDragging
                                  ? 'var(--pink)'
                                  : 'var(--teal)',
                              }}
                            >
                              <UploadCloud
                                className="h-9 w-9"
                                style={{ color: 'var(--pink)' }}
                                aria-hidden="true"
                              />
                              <p
                                className="mt-3 text-base font-medium"
                                style={{ color: 'var(--text)' }}
                              >
                                Drag and drop an image, or{' '}
                                <span
                                  className="underline underline-offset-4"
                                  style={{ color: 'var(--pink)' }}
                                >
                                  take photo / choose from gallery
                                </span>
                              </p>
                              <p
                                className="mt-1.5 text-sm"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                Check screenshots, IDs, receipts, or viral photos ·
                                JPG, PNG, WebP, GIF up to 20 MB
                              </p>
                            </div>
                          ) : (
                            <div
                              className="rounded-xl border p-4 flex flex-col sm:flex-row items-center gap-5"
                              style={{
                                backgroundColor: 'var(--forest)',
                                borderColor: 'var(--teal)',
                              }}
                            >
                              {imagePreviewUrl && (
                                <div className="relative h-36 w-full sm:w-48 shrink-0 overflow-hidden rounded-lg">
                                  <img
                                    src={imagePreviewUrl}
                                    alt="Uploaded preview for inspection"
                                    className="h-full w-full rounded-lg object-contain border"
                                    style={{
                                      backgroundColor: 'var(--plum-black)',
                                      borderColor: 'var(--card-border)',
                                    }}
                                  />
                                  {isLoading && (
                                    <div
                                      aria-hidden="true"
                                      className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-lg"
                                      style={{
                                        boxShadow:
                                          'inset 0 0 0 1.5px rgba(218, 123, 147, 0.72)',
                                      }}
                                    >
                                      <div
                                        className="tl-scan-beam h-[36%] w-full"
                                        style={{
                                          background:
                                            'linear-gradient(180deg, transparent 0%, rgba(218, 123, 147, 0.25) 60%, rgba(79, 163, 160, 0.38) 95%, transparent 100%)',
                                          borderBottom: '2px solid var(--pink)',
                                        }}
                                      />
                                    </div>
                                  )}
                                </div>
                              )}
                              <div className="flex-1 min-w-0 w-full">
                                <p
                                  className="truncate text-base font-semibold"
                                  style={{ color: 'var(--text)' }}
                                >
                                  {imageFile.name}
                                </p>
                                <p
                                  className="mt-1 text-sm tabular-nums"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  {imageFile.type || 'Image'} · {formatBytes(imageFile.size)}
                                  {imageMeta && imageMeta.width > 0
                                    ? ` · ${imageMeta.width}×${imageMeta.height}px`
                                    : ''}
                                </p>
                                {imageMeta && (
                                  <p
                                    className="mt-1 text-sm"
                                    style={{
                                      color:
                                        imageMeta.aiToolMarkers.length > 0
                                          ? 'var(--risk-high)'
                                          : imageMeta.hasCameraExif
                                          ? 'var(--risk-low)'
                                          : 'var(--text-muted)',
                                    }}
                                  >
                                    {imageMeta.aiToolMarkers.length > 0
                                      ? `Header markers detected: ${imageMeta.aiToolMarkers.join(', ')}`
                                      : imageMeta.hasCameraExif
                                      ? 'Camera EXIF metadata present'
                                      : 'No camera EXIF or AI generator tags in header'}
                                  </p>
                                )}

                                {/* Visible upload / read progress bar */}
                                <div className="mt-3">
                                  <div className="flex items-center justify-between text-sm mb-1" style={{ color: 'var(--text-muted)' }}>
                                    <span>{isLoading ? 'Preparing & scanning' : 'Ready for inspection'}</span>
                                    <span className="font-mono tabular-nums">{uploadProgress}%</span>
                                  </div>
                                  <div className="h-2 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--slate)' }}>
                                    <div
                                      className="h-full rounded-full transition-all duration-300"
                                      style={{
                                        width: `${uploadProgress}%`,
                                        background: 'linear-gradient(90deg, var(--teal), var(--pink))',
                                      }}
                                    />
                                  </div>
                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-3">
                                  <motion.button
                                    type="button"
                                    onMouseMove={handleMagneticMove}
                                    onMouseLeave={handleMagneticLeave}
                                    onClick={() => handleAnalyze()}
                                    disabled={isLoading}
                                    className="tl-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
                                  >
                                    {isLoading ? (
                                      <Loader2
                                        className="h-4 w-4 animate-spin"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <Search
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span>
                                      {isLoading ? 'Analyzing...' : 'Analyze'}
                                    </span>
                                  </motion.button>

                                  <button
                                    type="button"
                                    onClick={clearImage}
                                    disabled={isLoading}
                                    className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium cursor-pointer"
                                  >
                                    <Trash2
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    <span>Remove</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Friendly Error Message + Retry Action */}
                      {error && (
                        <div
                          role="alert"
                          className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm"
                          style={{
                            backgroundColor: 'var(--plum-black)',
                            borderColor: 'var(--risk-high)',
                            color: 'var(--text)',
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <AlertCircle
                              className="h-5 w-5 shrink-0 mt-0.5"
                              style={{ color: 'var(--risk-high)' }}
                              aria-hidden="true"
                            />
                            <span>{error}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                            <button
                              type="button"
                              onClick={() => handleAnalyze()}
                              className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-medium cursor-pointer"
                            >
                              <RefreshCw className="h-4 w-4" aria-hidden="true" />
                              <span>Retry</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setError(null);
                                setOfflineRuleFallback(null);
                              }}
                              aria-label="Dismiss error"
                              className="flex h-11 w-11 items-center justify-center rounded-lg cursor-pointer transition-opacity hover:opacity-75"
                              style={{ color: 'var(--pink)' }}
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Explicit Local Rule Pre-Check when AI is offline / unreachable */}
                      {error && offlineRuleFallback && (
                        <div
                          className="mt-4 rounded-xl border p-4 space-y-3"
                          style={{
                            backgroundColor: 'var(--forest)',
                            borderColor: 'var(--teal)',
                          }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p
                              className="text-sm font-semibold uppercase tracking-wider"
                              style={{ color: 'var(--pink)' }}
                            >
                              Local deterministic rule pre-check (AI unavailable)
                            </p>
                            <span
                              className="inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-sm font-semibold tabular-nums"
                              style={{
                                backgroundColor: 'var(--plum-black)',
                                borderColor:
                                  offlineRuleFallback.suggestedRisk === 'HIGH'
                                    ? 'var(--risk-high)'
                                    : offlineRuleFallback.suggestedRisk === 'MEDIUM'
                                    ? 'var(--risk-medium)'
                                    : 'var(--risk-low)',
                                color:
                                  offlineRuleFallback.suggestedRisk === 'HIGH'
                                    ? 'var(--risk-high)'
                                    : offlineRuleFallback.suggestedRisk === 'MEDIUM'
                                    ? 'var(--risk-medium)'
                                    : 'var(--risk-low)',
                              }}
                            >
                              Rule score: {offlineRuleFallback.ruleScore}/100 (
                              {offlineRuleFallback.suggestedRisk})
                            </span>
                          </div>
                          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                            {offlineRuleFallback.summaryLine}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {offlineRuleFallback.checks.map((chk) => {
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
                                  className="rounded-lg border px-3 py-2 space-y-1"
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
                                      className="text-sm font-semibold capitalize"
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
                          {offlineRuleFallback.suggestedRisk !== 'LOW' && (
                            <div
                              className="pt-2 border-t flex flex-wrap items-center gap-2 text-sm"
                              style={{ borderColor: 'var(--card-border)' }}
                            >
                              <span style={{ color: 'var(--text-muted)' }}>
                                Need to report fraud in India?
                              </span>
                              <a
                                href="tel:1930"
                                className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] font-semibold"
                              >
                                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                                <span>Call 1930</span>
                              </a>
                              <a
                                href="https://cybercrime.gov.in"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] font-medium"
                              >
                                <span>cybercrime.gov.in</span>
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Live Server Capacity / Demand Spike Countdown Timer */}
                      <div
                        className="mt-4 rounded-xl border px-4 py-3"
                        style={{
                          backgroundColor:
                            spikeRemainingSec > 0
                              ? 'rgba(46, 21, 27, 0.72)'
                              : 'rgba(28, 51, 52, 0.65)',
                          borderColor:
                            spikeRemainingSec > 0
                              ? 'var(--risk-medium)'
                              : 'var(--teal)',
                        }}
                      >
                        {spikeRemainingSec > 0 ? (
                          <div className="space-y-2.5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                              <div className="flex items-start sm:items-center gap-2.5">
                                <Clock
                                  className="h-5 w-5 shrink-0 mt-0.5 sm:mt-0"
                                  style={{ color: 'var(--risk-medium)' }}
                                  aria-hidden="true"
                                />
                                <div className="text-sm">
                                  <p
                                    className="font-semibold"
                                    style={{ color: 'var(--text)' }}
                                  >
                                    Server demand spike detected · Retry timer:{' '}
                                    <span
                                      className="font-mono tabular-nums"
                                      style={{ color: 'var(--risk-medium)' }}
                                    >
                                      00:{String(spikeRemainingSec).padStart(2, '0')}
                                    </span>
                                  </p>
                                  {spikeReason && (
                                    <p
                                      className="text-sm"
                                      style={{ color: 'var(--text-muted)' }}
                                    >
                                      {spikeReason}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAutoRetryOnClear((prev) => !prev)
                                  }
                                  aria-pressed={autoRetryOnClear}
                                  className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-medium cursor-pointer"
                                  style={{
                                    borderColor: autoRetryOnClear
                                      ? 'var(--risk-low)'
                                      : undefined,
                                    color: autoRetryOnClear
                                      ? 'var(--risk-low)'
                                      : undefined,
                                  }}
                                >
                                  <CheckCircle2
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {autoRetryOnClear
                                      ? 'Auto-retry ON'
                                      : 'Auto-retry'}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAnalyze()}
                                  disabled={isLoading}
                                  className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-semibold cursor-pointer disabled:opacity-60"
                                >
                                  <RefreshCw
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                  <span>Retry now</span>
                                </button>
                              </div>
                            </div>

                            <div
                              className="h-1.5 w-full overflow-hidden rounded-full"
                              style={{ backgroundColor: 'var(--slate)' }}
                            >
                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{
                                  width: `${Math.max(
                                    4,
                                    Math.min(
                                      100,
                                      Math.round(
                                        (spikeRemainingSec /
                                          Math.max(1, spikeTotalSeconds)) *
                                          100
                                      )
                                    )
                                  )}%`,
                                  background:
                                    'linear-gradient(90deg, var(--risk-medium), var(--pink))',
                                }}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                            <div className="flex items-center gap-2">
                              <CheckCircle2
                                className="h-4 w-4 shrink-0"
                                style={{ color: 'var(--risk-low)' }}
                                aria-hidden="true"
                              />
                              <span style={{ color: 'var(--text)' }}>
                                <strong className="font-semibold">
                                  Server status:
                                </strong>{' '}
                                Normal — no demand spikes detected
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => fetchServerStatus(true)}
                              disabled={isCheckingStatus}
                              className="tl-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 min-h-[44px] text-sm font-medium cursor-pointer disabled:opacity-60"
                            >
                              <RefreshCw
                                className={`h-3.5 w-3.5 ${
                                  isCheckingStatus ? 'animate-spin' : ''
                                }`}
                                aria-hidden="true"
                              />
                              <span>
                                {isCheckingStatus ? 'Checking...' : 'Check status'}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Recent tests strip linking straight to History drawer & Page 2 */}
                    {testHistory.length > 0 && (
                      <div
                        className="mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-3"
                        style={{ borderColor: 'var(--card-border)' }}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="inline-flex items-center gap-1.5 text-sm font-medium mr-1"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <History
                              className="h-4 w-4"
                              style={{ color: 'var(--pink)' }}
                              aria-hidden="true"
                            />
                            <span>Recent:</span>
                          </span>
                          {testHistory.slice(0, 3).map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleOpenReportFromHistory(item)}
                              className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 min-h-[44px] text-sm transition-colors cursor-pointer"
                              style={{
                                backgroundColor: 'var(--forest)',
                                borderColor: 'var(--teal)',
                                color: 'var(--text)',
                              }}
                            >
                              <span
                                className="font-semibold"
                                style={{
                                  color: getVerdictColorVar(item.result.verdict),
                                }}
                              >
                                {item.result.verdict}
                              </span>
                              <span className="truncate max-w-[150px]">
                                {item.label}
                              </span>
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => setHistoryDrawerOpen(true)}
                            className="inline-flex items-center gap-1 text-sm font-semibold transition-opacity hover:opacity-80 cursor-pointer whitespace-nowrap min-h-[44px]"
                            style={{ color: 'var(--risk-low)' }}
                          >
                            <span>Session drawer</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNavigatePage('insights', 'top')}
                            className="inline-flex items-center gap-1 text-sm font-semibold transition-opacity hover:opacity-80 cursor-pointer whitespace-nowrap min-h-[44px]"
                            style={{ color: 'var(--pink)' }}
                          >
                            <span>Tests &amp; global stats</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.section>

                {/* Live-style Threat Feed Ticker below Hero Card */}
                <ThreatFeedTicker />

                {/* Step-based Loading State & Results */}
                <div
                  id="results-section"
                  ref={resultsAnchorRef}
                  className="mx-auto max-w-4xl"
                >
                  <AnimatePresence mode="wait">
                    {isLoading && (
                      <motion.div
                        key="loading"
                        initial={{ opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="tl-card mt-8 rounded-2xl p-6 sm:p-8"
                      >
                        <div className="flex flex-col items-center text-center">
                          <Loader2
                            className="h-8 w-8 animate-spin"
                            style={{ color: 'var(--pink)' }}
                            aria-hidden="true"
                          />
                          <h2
                            className="mt-3 text-lg font-semibold"
                            style={{ color: 'var(--text)' }}
                          >
                            Inspecting your submission
                          </h2>
                          <p
                            className="mt-1 text-sm"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            Looking for observable fraud and manipulation signals
                          </p>

                          <div className="mt-6 grid w-full max-w-xl grid-cols-1 sm:grid-cols-3 gap-3">
                            {LOADING_STEPS.map((label, idx) => {
                              const isDone = loadingStep > idx;
                              const isCurrent = loadingStep === idx;
                              return (
                                <div
                                  key={label}
                                  className="flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors"
                                  style={{
                                    backgroundColor: isDone
                                      ? 'rgba(55, 110, 111, 0.35)'
                                      : isCurrent
                                      ? 'var(--plum-black)'
                                      : 'var(--forest)',
                                    borderColor: isDone
                                      ? 'var(--risk-low)'
                                      : isCurrent
                                      ? 'var(--pink)'
                                      : 'var(--card-border)',
                                    color:
                                      isDone || isCurrent
                                        ? 'var(--text)'
                                        : 'var(--text-muted)',
                                  }}
                                >
                                  {isDone ? (
                                    <Check
                                      className="h-4 w-4 shrink-0"
                                      style={{ color: 'var(--risk-low)' }}
                                    />
                                  ) : isCurrent ? (
                                    <Loader2
                                      className="h-4 w-4 animate-spin shrink-0"
                                      style={{ color: 'var(--pink)' }}
                                    />
                                  ) : (
                                    <span
                                      className="h-2 w-2 rounded-full shrink-0"
                                      style={{ backgroundColor: 'var(--teal)' }}
                                    />
                                  )}
                                  <span className="whitespace-nowrap">{label}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {!isLoading && result && (
                      <motion.div
                        key="results"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.28 }}
                      >
                        <AnalysisResults
                          result={result}
                          mode={analyzedMode}
                          originalText={analyzedTextSnapshot}
                          originalQuery={analyzedQuery}
                          language={language}
                          isTranslating={isTranslating}
                          onChangeLanguage={handleLanguageChange}
                          onNotify={showToast}
                          onSpikeDetected={triggerServerSpike}
                          onServerHealthy={clearServerSpike}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Pinned 3-Step Scroll Scene */}
                <PinnedHowItWorks />

                {/* Retractable About TruthLens Accordion Section */}
                <InfoSections />
              </motion.div>
            ) : (
              <motion.div
                key="page-insights"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <ScamInsightsPage
                  history={testHistory}
                  onOpenReport={handleOpenReportFromHistory}
                  onClearHistory={() => {
                    try {
                      window.localStorage.setItem(SEEDED_37_FLAG, 'cleared');
                    } catch {
                      // ignore storage errors
                    }
                    setTestHistory([]);
                    showToast('Local test log cleared.');
                  }}
                  onLoadSampleHistory={handleLoadSampleHistory}
                  onLoadRecorded37Tests={handleLoadRecorded37Tests}
                  onGoToAnalyzer={() => handleNavigatePage('analyzer', 'analyzer')}
                  onRunPastScamSuite={handleRunPastScamSuite}
                  onRunSinglePastScam={handleRunSinglePastScam}
                  isRunningSuite={isRunningSuite}
                  suiteProgress={suiteProgress}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Mobile Sticky Bottom Action Bar after Result (above safe-area-inset-bottom) */}
        <AnimatePresence>
          {showMobileStickyBar && (
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="no-print md:hidden fixed bottom-0 left-0 right-0 z-30 border-t px-4 pt-3 pb-safe"
              style={{
                backgroundColor: 'rgba(28, 51, 52, 0.97)',
                borderColor: 'var(--card-border)',
                boxShadow: '0 -12px 32px rgba(46, 21, 27, 0.45)',
              }}
            >
              <div className="mx-auto flex max-w-md items-center gap-3">
                <button
                  type="button"
                  onClick={handleShareQuickFromSticky}
                  className="tl-btn-primary flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Share warning</span>
                </button>
                <button
                  type="button"
                  onClick={handleAnalyzeAnother}
                  className="tl-btn-secondary flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Analyze another</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Footer in --plum-black */}
        <footer
          className={`relative z-10 border-t py-8 ${
            showMobileStickyBar ? 'pb-24 md:pb-8' : ''
          }`}
          style={{
            backgroundColor: 'var(--plum-black)',
            borderColor: 'var(--card-border)',
          }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
            <span className="font-semibold" style={{ color: 'var(--pink)' }}>
              TruthLens
            </span>
            <span style={{ color: 'var(--text-muted)' }}>
              See what&apos;s real. Spot what&apos;s not.
            </span>
          </div>
        </footer>

        {/* Toast Confirmation in --plum-black */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              role="status"
              aria-live="polite"
              className={`no-print fixed right-4 z-50 flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl ${
                showMobileStickyBar ? 'bottom-24 md:bottom-5' : 'bottom-5'
              }`}
              style={{
                backgroundColor: 'var(--plum-black)',
                borderColor: 'var(--pink)',
                color: 'var(--text)',
                boxShadow: 'var(--card-shadow)',
              }}
            >
              <Check
                className="h-4 w-4 shrink-0"
                style={{ color: 'var(--pink)' }}
                aria-hidden="true"
              />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
