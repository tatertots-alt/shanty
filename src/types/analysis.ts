export type InputMode = 'message' | 'link' | 'image';

export type PageView = 'analyzer' | 'insights';

export type LanguageCode = 'en' | 'hi' | 'mr';

export type ScanPhase = 'idle' | 'scanning' | 'complete';

export type Verdict = 'LOW' | 'MEDIUM' | 'HIGH' | 'UNCERTAIN';

export type Severity = 'LOW' | 'MEDIUM' | 'HIGH';

export type HighlightType =
  | 'urgency'
  | 'otp_request'
  | 'threat'
  | 'impersonation'
  | 'link'
  | 'offer';

export interface EvidenceItem {
  title: string;
  explanation: string;
  severity: Severity;
}

export interface HighlightedPhrase {
  text: string;
  type: HighlightType;
}

export interface SignalScore {
  name: string;
  score: number;
}

export interface DomainIntel {
  hostname: string;
  protocol: string;
  usesHttps: boolean;
  dnsResolves: boolean;
  isHomograph: boolean;
  isShortener: boolean;
  sslStatus: 'valid' | 'invalid' | 'none' | 'unavailable';
  sslIssuer?: string;
  notes: string[];
}

export interface ImageMetaReport {
  width: number;
  height: number;
  format: string;
  aiToolMarkers: string[];
  hasCameraExif: boolean;
  summaryNote: string;
}

export interface WebVerificationSource {
  title: string;
  uri: string;
}

export interface WebVerificationResult {
  summary: string;
  sources: WebVerificationSource[];
  isFallback?: boolean;
}

export type RuleCheckStatus = 'flagged' | 'warning' | 'clear';

export interface RuleCheckItem {
  id: string;
  label: string;
  status: RuleCheckStatus;
  detail: string;
  weight: number;
  matchedTokens?: string[];
}

export interface RuleAuditReport {
  mode: 'message' | 'link';
  ruleScore: number;
  suggestedRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  checks: RuleCheckItem[];
  summaryLine: string;
  promptContext: string;
}

export interface AnalysisResult {
  verdict: Verdict;
  confidence: number;
  summary: string;
  category: string;
  evidence: EvidenceItem[];
  highlighted_phrases: HighlightedPhrase[];
  signal_scores: SignalScore[];
  recommended_actions: string[];
  limitations: string;
  domain_intel?: DomainIntel;
  image_forensics?: ImageMetaReport;
  rule_audit?: RuleAuditReport;
}

export interface ExamplePreset {
  id: string;
  label: string;
  mode: 'message' | 'link';
  isSafe: boolean;
  riskTier?: 'scam' | 'suspicious' | 'safe';
  content: string;
}

export interface TestRecord {
  id: string;
  timestamp: string;
  mode: InputMode;
  label: string;
  textSnapshot: string;
  result: AnalysisResult;
  testNumber?: number;
  title?: string;
  complaintContext?: string;
  expectedTier?: 'scam' | 'suspicious' | 'safe';
  durationMs?: number;
  httpStatus?: number;
}
