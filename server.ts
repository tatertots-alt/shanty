import 'dotenv/config';
import express, { Request, Response } from 'express';
import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';
import tls from 'node:tls';
import path from 'node:path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  runLinkRuleChecks,
  runMessageRuleChecks,
} from './src/utils/ruleEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'rb.gy',
  'is.gd',
  'ow.ly',
  'shorturl.at',
  'cutt.ly',
  'tiny.cc',
]);

function isPrivateOrBlockedIp(ip: string): boolean {
  const cleanIp = ip.toLowerCase().trim();
  if (
    cleanIp === '::1' ||
    cleanIp === '::' ||
    cleanIp.startsWith('fc') ||
    cleanIp.startsWith('fd') ||
    cleanIp.startsWith('fe80') ||
    cleanIp.startsWith('::ffff:127.') ||
    cleanIp.startsWith('::ffff:10.') ||
    cleanIp.startsWith('::ffff:192.168.') ||
    cleanIp.startsWith('::ffff:169.254.')
  ) {
    return true;
  }

  if (net.isIPv4(cleanIp)) {
    const parts = cleanIp.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true;
  }
  return false;
}

interface SafeDomainIntel {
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

function checkTlsCertificate(
  resolvedIp: string,
  servername: string
): Promise<{ valid: boolean; issuer?: string }> {
  return new Promise((resolve) => {
    let settled = false;
    const done = (result: { valid: boolean; issuer?: string }) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const socket = tls.connect(
      {
        host: resolvedIp,
        port: 443,
        servername,
        rejectUnauthorized: false,
      },
      () => {
        const cert = socket.getPeerCertificate();
        const rawIssuer = cert?.issuer?.O || cert?.issuer?.CN;
        const issuerOrg = Array.isArray(rawIssuer)
          ? rawIssuer[0]
          : rawIssuer || undefined;
        const valid = socket.authorized;
        socket.end();
        done({ valid, issuer: issuerOrg });
      }
    );

    socket.setTimeout(2000, () => {
      socket.destroy();
      done({ valid: false });
    });

    socket.on('error', () => {
      socket.destroy();
      done({ valid: false });
    });
  });
}

async function inspectUrlSafely(rawUrl: string): Promise<SafeDomainIntel | null> {
  const candidate =
    /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  const hostname = parsed.hostname.toLowerCase();
  const usesHttps = parsed.protocol === 'https:';
  const isHomograph =
    hostname.includes('xn--') || /[^\x20-\x7E]/.test(rawUrl);
  const isShortener = URL_SHORTENERS.has(hostname.replace(/^www\./, ''));
  const notes: string[] = [];

  if (!usesHttps) {
    notes.push('Connection is unencrypted HTTP (missing HTTPS).');
  }
  if (isHomograph) {
    notes.push('Contains Punycode (xn--) or non-ASCII lookalike characters.');
  }
  if (isShortener) {
    notes.push('Uses a URL shortener that hides the final destination host.');
  }

  // Block localhost / internal hostnames and raw private IPs before DNS/TLS
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    (net.isIP(hostname) && isPrivateOrBlockedIp(hostname))
  ) {
    notes.push('Points to a private or local network address.');
    return {
      hostname,
      protocol: parsed.protocol.replace(':', ''),
      usesHttps,
      dnsResolves: false,
      isHomograph,
      isShortener,
      sslStatus: 'unavailable',
      notes,
    };
  }

  let dnsResolves = false;
  let resolvedPublicIp: string | null = null;
  try {
    const lookupRes = await dns.lookup(hostname);
    if (lookupRes?.address && !isPrivateOrBlockedIp(lookupRes.address)) {
      dnsResolves = true;
      resolvedPublicIp = lookupRes.address;
      notes.push('Public DNS record resolves.');
    } else {
      notes.push('DNS resolved to a restricted or non-public address.');
    }
  } catch {
    notes.push('Domain does not currently resolve in public DNS.');
  }

  let sslStatus: SafeDomainIntel['sslStatus'] = usesHttps ? 'unavailable' : 'none';
  let sslIssuer: string | undefined;

  if (usesHttps && resolvedPublicIp) {
    const certInfo = await checkTlsCertificate(resolvedPublicIp, hostname);
    sslStatus = certInfo.valid ? 'valid' : 'invalid';
    sslIssuer = certInfo.issuer;
    if (certInfo.valid) {
      notes.push(
        `Valid TLS certificate${sslIssuer ? ` issued by ${sslIssuer}` : ''}.`
      );
    } else {
      notes.push('Could not verify a valid trusted TLS certificate.');
    }
  }

  return {
    hostname,
    protocol: parsed.protocol.replace(':', ''),
    usesHttps,
    dnsResolves,
    isHomograph,
    isShortener,
    sslStatus,
    sslIssuer,
    notes,
  };
}

const SYSTEM_INSTRUCTION = `You are TruthLens, a cautious digital-fraud and media-forensics analyst helping ordinary people evaluate whether a message, link, or image is likely fraudulent, fake, or manipulated.

CORE ANALYSIS RULES:
1. Never claim 100% certainty. If evidence is weak, ambiguous, or mixed, return verdict "UNCERTAIN".
2. Base every finding strictly on observable details in the provided input. Do not invent or hallucinate evidence that is not present.
3. Keep all explanations in clear, plain, everyday English (accessible to non-technical users). Avoid jargon where a simple phrase works.
4. Always state honest boundaries of your inspection in the "limitations" field.

INPUT-SPECIFIC GUIDELINES:
- MESSAGE: Check for artificial urgency or threats, requests for OTP/PIN/CVV/passwords/UPI payments/remote access apps, impersonation of banks/government/police/CBI/customs/couriers/relatives, too-good-to-be-true lottery or prize offers, suspicious links or phone numbers, and unnatural formatting or pressure tactics. Understand English, Hindi, Marathi, and mixed (Hinglish) text fluently. Populate "highlighted_phrases" with exact substrings copied verbatim from the message text whenever suspicious phrases appear. For "signal_scores", include only message-relevant signals such as "Urgency", "Impersonation", "Payment / OTP request", and "Link risk" (if a link is present).
- LINK: Analyze the URL text structure AND any verified DNS/TLS/homograph infrastructure telemetry provided in the prompt (still note clearly that you did NOT fetch or render the webpage HTML itself). Inspect for lookalike or misspelled brand names, unusual or high-abuse TLDs (.xyz, .top, .club, etc.), excessive hyphens or subdomains, URL shorteners, raw IP addresses, misleading path keywords (e.g. verify-kyc, urgent-login), or missing HTTPS. State clearly in "limitations" that TruthLens did NOT open or render the webpage content or check WHOIS registration age. Set "highlighted_phrases" to []. For "signal_scores", include link-relevant signals such as "Lookalike / brand risk", "Domain & TLD risk", "Obfuscation / shortener", and "Transport security".
- IMAGE: Inspect visually for distorted hands, fingers, faces, teeth, or eyes; garbled or nonsensical text/logos; inconsistent lighting, reflections, or shadows; overly smooth plastic skin or unnatural textures; harsh cutouts or edge artifacts from splicing/editing; and mismatched context or forged official documents/screenshots. Factor in any extracted file header metadata (EXIF / AI software markers) if supplied in the prompt. Note clearly in "limitations" that inspection relies on visual analysis and basic header markers without reverse image search or cryptographic provenance. Set "highlighted_phrases" to []. For "signal_scores", include visual signals such as "Visual inconsistencies", "Text / logo artifacts", "Lighting & edge anomalies", and "Context plausibility".

OUTPUT QUALITY:
- "verdict": "LOW" (appears legitimate / low scam indicators), "MEDIUM" (mixed or moderate warning signs—verify carefully), "HIGH" (strong indicators of fraud, impersonation, or manipulation), or "UNCERTAIN" (insufficient or ambiguous evidence).
- "confidence": integer 0 to 100 reflecting how clear the observable indicators are (never 100; keep below 97).
- "summary": exactly one clear, plain-language sentence summarizing the verdict.
- "category": concise 2-5 word label (e.g. "Bank KYC impersonation scam", "Digital arrest coercion scam", "Likely AI-generated image", "Appears legitimate notification", "Suspicious lookalike URL").
- "evidence": 3 to 6 concise items, each anchored to an observable detail in the input, with severity "LOW", "MEDIUM", or "HIGH".
- "recommended_actions": 3 to 4 practical, plain-language next steps tailored to the situation (e.g., do not click links, call official number on back of card, report to cybercrime.gov.in or helpline 1930, block sender, verify via original source).`;

const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    verdict: {
      type: Type.STRING,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'UNCERTAIN'],
      description: 'Overall risk verdict.',
    },
    confidence: {
      type: Type.NUMBER,
      description: 'Confidence score from 0 to 100.',
    },
    summary: {
      type: Type.STRING,
      description: 'One-sentence plain-English summary of the verdict.',
    },
    category: {
      type: Type.STRING,
      description: 'Short category label for what this content appears to be.',
    },
    evidence: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          explanation: { type: Type.STRING },
          severity: {
            type: Type.STRING,
            enum: ['LOW', 'MEDIUM', 'HIGH'],
          },
        },
        required: ['title', 'explanation', 'severity'],
      },
      description: '3 to 6 observable evidence items.',
    },
    highlighted_phrases: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          type: {
            type: Type.STRING,
            enum: [
              'urgency',
              'otp_request',
              'threat',
              'impersonation',
              'link',
              'offer',
            ],
          },
        },
        required: ['text', 'type'],
      },
      description:
        'Exact substrings from the original message text that indicate risk (empty array for non-message inputs).',
    },
    signal_scores: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          score: { type: Type.NUMBER },
        },
        required: ['name', 'score'],
      },
      description: 'Relevant signal strength scores (0-100) for this input type.',
    },
    recommended_actions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 to 4 clear, actionable next steps for the user.',
    },
    limitations: {
      type: Type.STRING,
      description: 'Honest statement of the limitations of this analysis.',
    },
  },
  required: [
    'verdict',
    'confidence',
    'summary',
    'category',
    'evidence',
    'highlighted_phrases',
    'signal_scores',
    'recommended_actions',
    'limitations',
  ],
};

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function normalizeMimeType(mime: string): string {
  return mime.toLowerCase().split(';')[0].trim();
}

type SupportedLanguage = 'en' | 'hi' | 'mr';

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: 'plain everyday English',
  hi: 'plain everyday Hindi (Devanagari script)',
  mr: 'plain everyday Marathi (Devanagari script)',
};

function getLanguageInstruction(lang: SupportedLanguage): string {
  if (lang === 'en') return '';
  return `\n\nOUTPUT LANGUAGE REQUIREMENT:\nWrite "summary", "category", "evidence[].title", "evidence[].explanation", "signal_scores[].name", "recommended_actions", and "limitations" in ${LANGUAGE_LABELS[lang]}. Keep "verdict" ("LOW" | "MEDIUM" | "HIGH" | "UNCERTAIN"), "evidence[].severity" ("LOW" | "MEDIUM" | "HIGH"), and "highlighted_phrases[].type" strictly in English as defined by the schema. Keep "highlighted_phrases[].text" copied VERBATIM as exact substrings from the user's original input message so highlighting works accurately.`;
}

const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const SECONDARY_MODEL = 'gemini-3.5-flash';
const TERTIARY_MODEL = 'gemini-3.6-flash';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';
const DEFAULT_MODEL_CHAIN = [
  PRIMARY_MODEL,
  SECONDARY_MODEL,
  TERTIARY_MODEL,
  FALLBACK_MODEL,
];
const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 60;

const modelCooldownUntil = new Map<string, number>();
const responseCache = new Map<
  string,
  { expiresAt: number; payload: Record<string, unknown> }
>();

function makeCacheKey(parts: unknown[]): string {
  const hash = crypto.createHash('sha256');
  for (const part of parts) {
    hash.update(typeof part === 'string' ? part : JSON.stringify(part));
    hash.update('\0');
  }
  return hash.digest('hex');
}

function getCachedPayload(key: string): Record<string, unknown> | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry.payload;
}

function setCachedPayload(key: string, payload: Record<string, unknown>) {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    payload,
  });
}

const serverSpikeState: {
  spikeUntil: number;
  spikeReason: string | null;
  lastHealthyAt: number | null;
} = {
  spikeUntil: 0,
  spikeReason: null,
  lastHealthyAt: null,
};

function markServerHealthy() {
  serverSpikeState.spikeUntil = 0;
  serverSpikeState.spikeReason = null;
  serverSpikeState.lastHealthyAt = Date.now();
}

function markServerSpike(reason: string, retryAfterSeconds = 20) {
  const until = Date.now() + Math.max(5, retryAfterSeconds) * 1000;
  if (until > serverSpikeState.spikeUntil) {
    serverSpikeState.spikeUntil = until;
    serverSpikeState.spikeReason = reason;
  }
}

function getServerStatusSnapshot() {
  const now = Date.now();
  if (serverSpikeState.spikeUntil > 0 && now >= serverSpikeState.spikeUntil) {
    serverSpikeState.spikeUntil = 0;
    serverSpikeState.spikeReason = null;
  }
  const remainingSeconds =
    serverSpikeState.spikeUntil > now
      ? Math.ceil((serverSpikeState.spikeUntil - now) / 1000)
      : 0;
  return {
    ok: true,
    hasSpike: remainingSeconds > 0,
    remainingSeconds,
    spikeUntil: remainingSeconds > 0 ? serverSpikeState.spikeUntil : 0,
    reason: remainingSeconds > 0 ? serverSpikeState.spikeReason : null,
    lastHealthyAt: serverSpikeState.lastHealthyAt,
  };
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'object' && err !== null && 'message' in err) {
    return String((err as { message?: unknown }).message ?? '');
  }
  return String(err ?? '');
}

function getErrorStatus(err: unknown): number {
  if (typeof err === 'object' && err !== null) {
    if ('status' in err) {
      const num = Number((err as { status?: number }).status);
      if (!Number.isNaN(num) && num >= 100) return num;
    }
    if ('code' in err) {
      const num = Number((err as { code?: number }).code);
      if (!Number.isNaN(num) && num >= 100) return num;
    }
  }
  const msg = getErrorMessage(err);
  const jsonCodeMatch = msg.match(/"code"\s*:\s*(\d{3})/);
  if (jsonCodeMatch) {
    const parsed = Number(jsonCodeMatch[1]);
    if (!Number.isNaN(parsed) && parsed >= 100) return parsed;
  }
  if (msg.includes('UNAVAILABLE') || msg.toLowerCase().includes('high demand')) {
    return 503;
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return 429;
  }
  return 0;
}

function isHighDemandSpike(err: unknown): boolean {
  const status = getErrorStatus(err);
  const msg = getErrorMessage(err).toLowerCase();
  return (
    status === 503 ||
    status === 502 ||
    status === 504 ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('spikes in demand')
  );
}

function isDailyQuotaExhausted(err: unknown): boolean {
  const msg = getErrorMessage(err);
  return (
    msg.includes('GenerateRequestsPerDay') ||
    msg.includes('PerDay') ||
    msg.includes('per day limit exceeded') ||
    msg.includes('limit: 20')
  );
}

function buildQuotaErrorMessage(err: unknown): string {
  if (isDailyQuotaExhausted(err)) {
    return 'Daily free-tier Gemini API request quota has been reached for this project. Wait for the daily reset or select a billing-enabled API key in Settings > Secrets.';
  }
  return 'Analysis rate limit temporarily reached. Please wait for the countdown timer and try again.';
}

function sanitizeAnalysisResult(
  raw: Record<string, unknown>
): Record<string, unknown> {
  const validVerdicts = new Set(['LOW', 'MEDIUM', 'HIGH', 'UNCERTAIN']);
  const validSeverities = new Set(['LOW', 'MEDIUM', 'HIGH']);
  const validHighlightTypes = new Set([
    'urgency',
    'otp_request',
    'threat',
    'impersonation',
    'link',
    'offer',
  ]);

  const verdict =
    typeof raw.verdict === 'string' && validVerdicts.has(raw.verdict)
      ? raw.verdict
      : 'UNCERTAIN';

  const rawConfidence = Number(raw.confidence);
  const confidence = Number.isFinite(rawConfidence)
    ? Math.max(5, Math.min(96, Math.round(rawConfidence)))
    : 50;

  const summary =
    typeof raw.summary === 'string' && raw.summary.trim()
      ? raw.summary.trim()
      : 'Risk signals were mixed; verify directly through an official channel before acting.';

  const category =
    typeof raw.category === 'string' && raw.category.trim()
      ? raw.category.trim()
      : 'Digital safety assessment';

  const evidence = Array.isArray(raw.evidence)
    ? raw.evidence
        .filter((e): e is Record<string, unknown> => typeof e === 'object' && e !== null)
        .slice(0, 6)
        .map((item) => ({
          title:
            typeof item.title === 'string' && item.title.trim()
              ? item.title.trim()
              : 'Observed indicator',
          explanation:
            typeof item.explanation === 'string' && item.explanation.trim()
              ? item.explanation.trim()
              : 'Review this detail carefully against official communications.',
          severity:
            typeof item.severity === 'string' && validSeverities.has(item.severity)
              ? item.severity
              : 'MEDIUM',
        }))
    : [];

  const highlighted_phrases = Array.isArray(raw.highlighted_phrases)
    ? raw.highlighted_phrases
        .filter((p): p is Record<string, unknown> => typeof p === 'object' && p !== null)
        .filter((p) => typeof p.text === 'string' && p.text.trim().length > 0)
        .map((p) => ({
          text: String(p.text),
          type:
            typeof p.type === 'string' && validHighlightTypes.has(p.type)
              ? p.type
              : 'urgency',
        }))
    : [];

  const signal_scores = Array.isArray(raw.signal_scores)
    ? raw.signal_scores
        .filter((s): s is Record<string, unknown> => typeof s === 'object' && s !== null)
        .filter((s) => typeof s.name === 'string' && s.name.trim().length > 0)
        .slice(0, 6)
        .map((s) => {
          const val = Number(s.score);
          return {
            name: String(s.name).trim(),
            score: Number.isFinite(val)
              ? Math.max(0, Math.min(100, Math.round(val)))
              : 50,
          };
        })
    : [];

  const recommended_actions = Array.isArray(raw.recommended_actions)
    ? raw.recommended_actions
        .filter((a): a is string => typeof a === 'string' && a.trim().length > 0)
        .slice(0, 5)
    : [
        'Do not share OTPs, PINs, or transfer money before verifying independently.',
        'Confirm directly via an official app or customer-care number.',
      ];

  const limitations =
    typeof raw.limitations === 'string' && raw.limitations.trim()
      ? raw.limitations.trim()
      : 'AI-assisted inspection estimates risk from observable patterns and is not a final guarantee.';

  return {
    verdict,
    confidence,
    summary,
    category,
    evidence,
    highlighted_phrases,
    signal_scores,
    recommended_actions,
    limitations,
  };
}

function getActiveModelOrder(preferredOrder: string[]): string[] {
  const now = Date.now();
  const available = preferredOrder.filter((m) => {
    const until = modelCooldownUntil.get(m);
    if (!until) return true;
    if (now >= until) {
      modelCooldownUntil.delete(m);
      return true;
    }
    return false;
  });
  return available.length > 0 ? available : [preferredOrder[preferredOrder.length - 1]];
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: string | { parts: Array<Record<string, unknown>> },
  systemInstruction: string = SYSTEM_INSTRUCTION,
  maxRetriesPerModel = 1,
  modelOrder: string[] = DEFAULT_MODEL_CHAIN
) {
  let lastError: unknown;
  let lastSpikeError: unknown;
  const modelsToTry = getActiveModelOrder(modelOrder);

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt <= maxRetriesPerModel; attempt++) {
      try {
        const result = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: ANALYSIS_RESPONSE_SCHEMA,
          },
        });
        markServerHealthy();
        return result;
      } catch (err: unknown) {
        lastError = err;
        const status = getErrorStatus(err);

        if (isHighDemandSpike(err)) {
          lastSpikeError = err;
          if (attempt >= 1) {
            modelCooldownUntil.set(model, Date.now() + 45 * 1000);
            break;
          }
        }

        if (status === 429 && isDailyQuotaExhausted(err)) {
          modelCooldownUntil.set(model, Date.now() + 15 * 60 * 1000);
          break;
        }

        const isTransient =
          status === 429 || status >= 500 || status === 0 || isHighDemandSpike(err);
        if (!isTransient) {
          throw err;
        }
        if (attempt < maxRetriesPerModel) {
          const jitter = Math.floor(Math.random() * 250);
          await new Promise((resolve) =>
            setTimeout(resolve, 800 * (attempt + 1) + jitter)
          );
        }
      }
    }
  }
  throw lastSpikeError ?? lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json(getServerStatusSnapshot());
  });

  app.get('/api/server-status', (_req: Request, res: Response) => {
    res.json(getServerStatusSnapshot());
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(500).json({
          error:
            'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const {
        mode,
        text,
        url,
        fileData,
        mimeType,
        fileName,
        language,
        imageMetadataSummary,
      } = req.body as {
        mode?: string;
        text?: string;
        url?: string;
        fileData?: string;
        mimeType?: string;
        fileName?: string;
        language?: string;
        imageMetadataSummary?: string;
      };

      const targetLang: SupportedLanguage =
        language === 'hi' || language === 'mr' ? language : 'en';

      if (!mode || !['message', 'link', 'image'].includes(mode)) {
        res.status(400).json({ error: 'Invalid analysis mode selected.' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      let contents: string | { parts: Array<Record<string, unknown>> };
      let domainIntel: SafeDomainIntel | null = null;
      let ruleAudit: ReturnType<typeof runMessageRuleChecks> | null = null;

      if (mode === 'message') {
        const trimmed = (text ?? '').trim();
        if (!trimmed) {
          res.status(400).json({ error: 'Please paste or type a message to analyze.' });
          return;
        }
        if (trimmed.length > 15000) {
          res.status(400).json({
            error: 'Message is too long. Please keep it under 15,000 characters.',
          });
          return;
        }
        ruleAudit = runMessageRuleChecks(trimmed);
        contents = `Analyze the following message for signs of fraud, impersonation, social engineering, or manipulation. Return exact substrings in "highlighted_phrases" that appear verbatim in the message below.${getLanguageInstruction(
          targetLang
        )}\n\n${ruleAudit.promptContext}\n\nMESSAGE TEXT:\n"""\n${trimmed}\n"""`;
      } else if (mode === 'link') {
        const trimmedUrl = (url ?? '').trim();
        if (!trimmedUrl) {
          res.status(400).json({ error: 'Please enter a URL or link to analyze.' });
          return;
        }
        if (trimmedUrl.length > 2048) {
          res.status(400).json({ error: 'URL is too long to inspect.' });
          return;
        }

        ruleAudit = runLinkRuleChecks(trimmedUrl);
        domainIntel = await inspectUrlSafely(trimmedUrl);
        const intelText = domainIntel
          ? `\n\nLIVE INFRASTRUCTURE CHECKS:\n- Hostname: ${domainIntel.hostname}\n- Uses HTTPS: ${domainIntel.usesHttps}\n- DNS Resolves: ${domainIntel.dnsResolves}\n- Homograph / Punycode: ${domainIntel.isHomograph}\n- Known Shortener: ${domainIntel.isShortener}\n- SSL Certificate: ${domainIntel.sslStatus}${domainIntel.sslIssuer ? ` (Issuer: ${domainIntel.sslIssuer})` : ''}\n- Notes: ${domainIntel.notes.join(' ')}`
          : '';

        contents = `Analyze the following URL and verified live DNS/SSL checks (do not claim to have rendered webpage HTML) for phishing, lookalike domains, suspicious TLDs, obfuscation, or safety indicators.${getLanguageInstruction(
          targetLang
        )}\n\nURL TO INSPECT:\n${trimmedUrl}\n\n${ruleAudit.promptContext}${intelText}`;
      } else {
        if (!fileData || !mimeType) {
          res.status(400).json({
            error: 'Please upload a valid image file first.',
          });
          return;
        }

        const normalizedMime = normalizeMimeType(mimeType);
        if (!ALLOWED_IMAGE_MIMES.has(normalizedMime)) {
          res.status(400).json({
            error: 'Unsupported image format. Please upload JPG, PNG, WebP, or GIF.',
          });
          return;
        }

        const metaNote = imageMetadataSummary
          ? `\n\nCLIENT FILE HEADER FORENSICS:\n${imageMetadataSummary}`
          : '';

        const promptText = `Inspect this image${fileName ? ` (${fileName})` : ''} for visual signs of AI generation, digital manipulation, forged documents/screenshots, or scam indicators.${metaNote}${getLanguageInstruction(
          targetLang
        )}`;

        contents = {
          parts: [
            {
              inlineData: {
                mimeType: normalizedMime,
                data: fileData,
              },
            },
            {
              text: promptText,
            },
          ],
        };
      }

      const cacheKey = makeCacheKey([
        'analyze-v2',
        mode,
        targetLang,
        mode === 'message'
          ? (text ?? '').trim()
          : mode === 'link'
          ? (url ?? '').trim()
          : `${normalizeMimeType(mimeType ?? '')}:${fileData ?? ''}`,
      ]);

      const cached = getCachedPayload(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const response = await generateWithRetry(ai, contents);
      const rawText = (response.text ?? '').trim();

      if (!rawText) {
        res.status(502).json({
          error: 'The analyzer returned an empty response. Please try again.',
        });
        return;
      }

      let rawParsed: Record<string, unknown>;
      try {
        rawParsed = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        res.status(502).json({
          error: 'The analyzer returned malformed output. Please try again.',
        });
        return;
      }

      const parsed = sanitizeAnalysisResult(rawParsed);
      if (domainIntel) {
        parsed.domain_intel = domainIntel;
      }
      if (ruleAudit) {
        parsed.rule_audit = ruleAudit;
      }
      setCachedPayload(cacheKey, parsed);
      res.json(parsed);
    } catch (error: unknown) {
      const status = getErrorStatus(error) || 500;
      console.error(
        `TruthLens analysis error (${status}):`,
        getErrorMessage(error).slice(0, 320)
      );

      if (status === 400 || status === 403) {
        res.status(status).json({
          error:
            'Could not authenticate with Gemini API or the input format was rejected. Please verify GEMINI_API_KEY in Settings > Secrets or try a smaller/different file.',
        });
        return;
      }

      if (isHighDemandSpike(error)) {
        const retryAfterSeconds = 20;
        markServerSpike(
          'Upstream AI server is experiencing a temporary high-demand spike.',
          retryAfterSeconds
        );
        const snap = getServerStatusSnapshot();
        res.status(503).json({
          error:
            'The AI server is experiencing a temporary high-demand spike (503). Please wait for the countdown timer and retry.',
          code: 503,
          spike: true,
          retryAfterSeconds: snap.remainingSeconds || retryAfterSeconds,
          spikeUntil: snap.spikeUntil,
        });
        return;
      }

      if (status === 429) {
        const dailyExhausted = isDailyQuotaExhausted(error);
        if (!dailyExhausted) {
          markServerSpike(
            'Temporary request rate limit reached on upstream AI server.',
            45
          );
        }
        const snap = getServerStatusSnapshot();
        res.status(429).json({
          error: buildQuotaErrorMessage(error),
          code: 429,
          spike: !dailyExhausted,
          dailyQuotaExhausted: dailyExhausted,
          retryAfterSeconds: dailyExhausted ? 0 : snap.remainingSeconds || 45,
          spikeUntil: dailyExhausted ? 0 : snap.spikeUntil,
        });
        return;
      }

      res.status(500).json({
        error:
          'Something went wrong while contacting the AI analyzer. Please retry in a moment.',
      });
    }
  });

  app.post('/api/translate', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(500).json({
          error: 'Gemini API key is not configured for live translation.',
        });
        return;
      }

      const { result, targetLanguage } = req.body as {
        result?: Record<string, unknown>;
        targetLanguage?: string;
      };

      const targetLang: SupportedLanguage =
        targetLanguage === 'hi' || targetLanguage === 'mr'
          ? targetLanguage
          : 'en';

      if (!result || typeof result !== 'object') {
        res.status(400).json({ error: 'Missing analysis result to translate.' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const translateCacheKey = makeCacheKey([
        'translate',
        targetLang,
        result,
      ]);
      const cachedTranslation = getCachedPayload(translateCacheKey);
      if (cachedTranslation) {
        res.json(cachedTranslation);
        return;
      }

      const translateInstruction = `You are a careful translator for TruthLens fraud-analysis reports. Translate the human-readable fields ("summary", "category", "evidence[].title", "evidence[].explanation", "signal_scores[].name", "recommended_actions", "limitations") into ${LANGUAGE_LABELS[targetLang]}. Preserve the exact numbers for "confidence" and "signal_scores[].score", preserve the exact enum values for "verdict" and "severity", and keep "highlighted_phrases" completely unchanged so text highlights stay aligned with the original message.`;

      const prompt = `Translate this TruthLens JSON report into ${LANGUAGE_LABELS[targetLang]} without changing scores, verdicts, severity enums, or highlighted_phrases:\n\n${JSON.stringify(
        result
      )}`;

      const response = await generateWithRetry(
        ai,
        prompt,
        translateInstruction,
        1,
        DEFAULT_MODEL_CHAIN
      );
      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty translation response.' });
        return;
      }

      let rawParsed: Record<string, unknown>;
      try {
        rawParsed = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        res.status(502).json({ error: 'Malformed translation response.' });
        return;
      }
      const parsed = sanitizeAnalysisResult(rawParsed);
      if (result.domain_intel) {
        parsed.domain_intel = result.domain_intel;
      }
      if (result.image_forensics) {
        parsed.image_forensics = result.image_forensics;
      }
      if (result.rule_audit) {
        parsed.rule_audit = result.rule_audit;
      }
      setCachedPayload(translateCacheKey, parsed);
      res.json(parsed);
    } catch (error) {
      const status = getErrorStatus(error) || 500;
      console.error(
        `TruthLens translation error (${status}):`,
        getErrorMessage(error).slice(0, 320)
      );
      if (isHighDemandSpike(error)) {
        const retryAfterSeconds = 20;
        markServerSpike(
          'Upstream AI server is experiencing a temporary high-demand spike.',
          retryAfterSeconds
        );
        const snap = getServerStatusSnapshot();
        res.status(503).json({
          error:
            'The AI server is experiencing a temporary high-demand spike (503). Please wait for the countdown timer and retry.',
          code: 503,
          spike: true,
          retryAfterSeconds: snap.remainingSeconds || retryAfterSeconds,
          spikeUntil: snap.spikeUntil,
        });
        return;
      }
      if (status === 429) {
        const dailyExhausted = isDailyQuotaExhausted(error);
        if (!dailyExhausted) {
          markServerSpike('Temporary request rate limit reached.', 45);
        }
        const snap = getServerStatusSnapshot();
        res.status(429).json({
          error: buildQuotaErrorMessage(error),
          code: 429,
          spike: !dailyExhausted,
          retryAfterSeconds: dailyExhausted ? 0 : snap.remainingSeconds || 45,
          spikeUntil: dailyExhausted ? 0 : snap.spikeUntil,
        });
        return;
      }
      res.status(500).json({
        error: 'Could not translate this report right now. Please try again.',
      });
    }
  });

  app.post('/api/verify-claim', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(500).json({
          error: 'Gemini API key is not configured for live web verification.',
        });
        return;
      }

      const { query, category, language } = req.body as {
        query?: string;
        category?: string;
        language?: string;
      };

      const targetLang: SupportedLanguage =
        language === 'hi' || language === 'mr' ? language : 'en';
      const trimmedQuery = (query ?? '').trim().slice(0, 800);

      if (!trimmedQuery) {
        res.status(400).json({ error: 'Nothing provided to verify.' });
        return;
      }

      const verifyCacheKey = makeCacheKey([
        'verify',
        targetLang,
        category ?? '',
        trimmedQuery,
      ]);
      const cachedVerify = getCachedPayload(verifyCacheKey);
      if (cachedVerify) {
        res.json(cachedVerify);
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = `Using live Google Search, fact-check whether this suspicious claim, domain, or message matches an official organization website or documented scam warning. Keep the answer to 2-3 clear plain-language sentences in ${LANGUAGE_LABELS[targetLang]}.\n\nCategory: ${category ?? 'Digital safety check'}\nClaim / Input: ${trimmedQuery}`;

      let response;
      let lastVerifyError: unknown;
      for (const model of getActiveModelOrder(DEFAULT_MODEL_CHAIN)) {
        try {
          response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              tools: [{ googleSearch: {} }],
            },
          });
          markServerHealthy();
          break;
        } catch (err) {
          lastVerifyError = err;
          if (getErrorStatus(err) === 429 && isDailyQuotaExhausted(err)) {
            modelCooldownUntil.set(model, Date.now() + 15 * 60 * 1000);
            continue;
          }
          if (getErrorStatus(err) === 429 || isHighDemandSpike(err)) {
            modelCooldownUntil.set(model, Date.now() + 45 * 1000);
            continue;
          }
          throw err;
        }
      }

      if (!response) {
        throw lastVerifyError;
      }

      const rawSummary = (response.text ?? '').trim();
      const chunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources: Array<{ title: string; uri: string }> = [];

      for (const chunk of chunks) {
        const uri = chunk?.web?.uri;
        const title = chunk?.web?.title || 'Verified web source';
        if (
          typeof uri === 'string' &&
          (uri.startsWith('https://') || uri.startsWith('http://')) &&
          !sources.some((s) => s.uri === uri)
        ) {
          sources.push({ title, uri });
        }
        if (sources.length >= 4) break;
      }

      const payload = {
        summary:
          rawSummary ||
          'Checked against public web advisories. Verify directly through the official domain listed below.',
        sources,
      };
      setCachedPayload(verifyCacheKey, payload);
      res.json(payload);
    } catch (error) {
      const status = getErrorStatus(error) || 500;
      console.error(
        `TruthLens web verification error (${status}):`,
        getErrorMessage(error).slice(0, 320)
      );
      if (isHighDemandSpike(error)) {
        const retryAfterSeconds = 20;
        markServerSpike(
          'Upstream AI server is experiencing a temporary high-demand spike.',
          retryAfterSeconds
        );
        const snap = getServerStatusSnapshot();
        res.status(503).json({
          error:
            'The AI server is experiencing a temporary high-demand spike (503). Please wait for the countdown timer and retry.',
          code: 503,
          spike: true,
          retryAfterSeconds: snap.remainingSeconds || retryAfterSeconds,
          spikeUntil: snap.spikeUntil,
        });
        return;
      }
      if (status === 429) {
        const dailyExhausted = isDailyQuotaExhausted(error);
        if (!dailyExhausted) {
          markServerSpike('Temporary request rate limit reached.', 45);
        }
        const snap = getServerStatusSnapshot();
        res.status(429).json({
          error: buildQuotaErrorMessage(error),
          code: 429,
          spike: !dailyExhausted,
          retryAfterSeconds: dailyExhausted ? 0 : snap.remainingSeconds || 45,
          spikeUntil: dailyExhausted ? 0 : snap.spikeUntil,
        });
        return;
      }
      res.status(500).json({
        error: 'Live web verification is temporarily unavailable.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TruthLens server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TruthLens server:', err);
  process.exit(1);
});
