import { RuleAuditReport, RuleCheckItem } from '../types/analysis';

const OFFICIAL_BRAND_DOMAINS: Array<{
  brand: string;
  keywords: string[];
  officialRoots: string[];
}> = [
  {
    brand: 'HDFC Bank',
    keywords: ['hdfc'],
    officialRoots: ['hdfcbank.com', 'hdfc.com'],
  },
  {
    brand: 'SBI',
    keywords: ['sbi', 'onlinesbi', 'yono'],
    officialRoots: ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.com'],
  },
  {
    brand: 'ICICI Bank',
    keywords: ['icici'],
    officialRoots: ['icicibank.com'],
  },
  {
    brand: 'Axis Bank',
    keywords: ['axisbank', 'axis-bank'],
    officialRoots: ['axisbank.com'],
  },
  {
    brand: 'Kotak Bank',
    keywords: ['kotak'],
    officialRoots: ['kotak.com'],
  },
  {
    brand: 'Paytm',
    keywords: ['paytm'],
    officialRoots: ['paytm.com'],
  },
  {
    brand: 'PhonePe',
    keywords: ['phonepe'],
    officialRoots: ['phonepe.com'],
  },
  {
    brand: 'Google Pay',
    keywords: ['gpay', 'googlepay'],
    officialRoots: ['pay.google.com', 'google.com'],
  },
  {
    brand: 'Parivahan / e-Challan',
    keywords: ['parivahan', 'echallan', 'e-challan'],
    officialRoots: ['parivahan.gov.in', 'echallan.parivahan.gov.in'],
  },
  {
    brand: 'Income Tax / Gov India',
    keywords: ['incometax', 'uidai', 'aadhaar', 'epfo', 'sancharsaathi'],
    officialRoots: [
      'incometax.gov.in',
      'uidai.gov.in',
      'epfindia.gov.in',
      'sancharsaathi.gov.in',
      'gov.in',
      'nic.in',
    ],
  },
  {
    brand: 'BlueDart',
    keywords: ['bluedart'],
    officialRoots: ['bluedart.com'],
  },
  {
    brand: 'FedEx',
    keywords: ['fedex'],
    officialRoots: ['fedex.com'],
  },
  {
    brand: 'Amazon',
    keywords: ['amazon', 'amaz0n'],
    officialRoots: ['amazon.in', 'amazon.com', 'amzn.to'],
  },
  {
    brand: 'Flipkart',
    keywords: ['flipkart'],
    officialRoots: ['flipkart.com'],
  },
];

const SHORTENER_HOSTS = new Set([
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

const HIGH_ABUSE_TLDS = [
  '.xyz',
  '.top',
  '.club',
  '.click',
  '.tk',
  '.ml',
  '.ga',
  '.cf',
  '.gq',
  '.buzz',
  '.work',
  '.icu',
  '.vip',
  '.rest',
  '.monster',
];

function hostMatchesRoot(hostname: string, roots: string[]): boolean {
  const clean = hostname.toLowerCase().replace(/^www\./, '');
  return roots.some((root) => clean === root || clean.endsWith(`.${root}`));
}

function findMatches(text: string, patterns: RegExp[]): string[] {
  const found = new Set<string>();
  for (const re of patterns) {
    const m = text.match(re);
    if (m && m[0]) {
      found.add(m[0].trim());
    }
  }
  return Array.from(found).slice(0, 4);
}

function isRawIpHost(hostname: string): boolean {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) return true;
  if (hostname.startsWith('[') && hostname.endsWith(']')) return true;
  return false;
}

export function runLinkRuleChecks(rawUrl: string): RuleAuditReport {
  const trimmed = rawUrl.trim();
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL | null = null;
  try {
    parsed = new URL(candidate);
  } catch {
    parsed = null;
  }

  const checks: RuleCheckItem[] = [];
  let totalWeight = 0;

  if (!parsed || !parsed.hostname) {
    checks.push({
      id: 'url-syntax',
      label: 'URL structure',
      status: 'warning',
      detail: 'Link format is incomplete or malformed; verify carefully before opening.',
      weight: 30,
    });
    return {
      mode: 'link',
      ruleScore: 30,
      suggestedRisk: 'MEDIUM',
      checks,
      summaryLine: 'Rule check: malformed URL structure.',
      promptContext: 'RULE-BASED PRE-CHECK:\n- URL syntax appears malformed or incomplete.',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const fullPath = `${parsed.pathname}${parsed.search}`.toLowerCase();
  const usesHttps = /^https:\/\//i.test(trimmed) || (!/^http:\/\//i.test(trimmed) && parsed.protocol === 'https:');
  const explicitHttp = /^http:\/\//i.test(trimmed);

  // 1. Transport security
  if (explicitHttp) {
    checks.push({
      id: 'https',
      label: 'Encryption (HTTPS)',
      status: 'flagged',
      detail: 'Uses unencrypted http:// — legitimate banks and government portals enforce HTTPS.',
      weight: 22,
    });
    totalWeight += 22;
  } else {
    checks.push({
      id: 'https',
      label: 'Encryption (HTTPS)',
      status: 'clear',
      detail: usesHttps ? 'Uses HTTPS transport.' : 'HTTPS scheme assumed.',
      weight: 0,
    });
  }

  // 2. Raw IP address host or @ obfuscation or Punycode homograph
  const rawIp = isRawIpHost(hostname);
  const hasUserInfoAt = parsed.username !== '' || trimmed.includes('@');
  const isPunycode = hostname.includes('xn--') || /[^\x20-\x7E]/.test(trimmed);

  if (rawIp || hasUserInfoAt || isPunycode) {
    const reasons: string[] = [];
    if (rawIp) reasons.push('raw IP host instead of a domain name');
    if (hasUserInfoAt) reasons.push('contains "@" credential-masking syntax');
    if (isPunycode) reasons.push('contains Punycode (xn--) or lookalike characters');
    checks.push({
      id: 'obfuscation',
      label: 'Host obfuscation',
      status: 'flagged',
      detail: `Suspicious pattern: ${reasons.join(', ')}.`,
      weight: 32,
    });
    totalWeight += 32;
  } else {
    checks.push({
      id: 'obfuscation',
      label: 'Host obfuscation',
      status: 'clear',
      detail: 'No raw IP, "@" redirect trick, or homograph encoding detected.',
      weight: 0,
    });
  }

  // 3. Lookalike brand impersonation
  let brandFlagged: { brand: string; officialRoots: string[] } | null = null;
  let brandOfficial: string | null = null;
  for (const entry of OFFICIAL_BRAND_DOMAINS) {
    if (hostMatchesRoot(hostname, entry.officialRoots)) {
      brandOfficial = entry.brand;
      break;
    }
    if (entry.keywords.some((kw) => hostname.includes(kw))) {
      brandFlagged = { brand: entry.brand, officialRoots: entry.officialRoots };
      break;
    }
  }

  if (brandFlagged) {
    checks.push({
      id: 'lookalike-brand',
      label: 'Brand impersonation',
      status: 'flagged',
      detail: `Host "${hostname}" mentions ${brandFlagged.brand} but does not match its official domain (${brandFlagged.officialRoots[0]}).`,
      weight: 40,
      matchedTokens: [brandFlagged.brand],
    });
    totalWeight += 40;
  } else if (brandOfficial) {
    checks.push({
      id: 'lookalike-brand',
      label: 'Official domain match',
      status: 'clear',
      detail: `Hostname matches official ${brandOfficial} domain.`,
      weight: 0,
    });
  } else {
    checks.push({
      id: 'lookalike-brand',
      label: 'Brand impersonation',
      status: 'clear',
      detail: 'No obvious major bank/government brand spoofing in the hostname.',
      weight: 0,
    });
  }

  // 4. URL shortener
  const cleanHost = hostname.replace(/^www\./, '');
  const isShortener = SHORTENER_HOSTS.has(cleanHost);
  if (isShortener) {
    checks.push({
      id: 'shortener',
      label: 'URL shortener',
      status: 'warning',
      detail: `Uses "${cleanHost}", which hides the true destination domain until clicked.`,
      weight: 28,
    });
    totalWeight += 28;
  }

  // 5. High-abuse TLD, extra hyphens, or phishing path keywords
  const matchedTld = HIGH_ABUSE_TLDS.find((tld) => hostname.endsWith(tld));
  const hyphenCount = (hostname.match(/-/g) || []).length;
  const subdomainCount = hostname.split('.').length - 2;
  const riskyPathTokens = findMatches(fullPath, [
    /verify[-_]?otp/i,
    /verify[-_]?kyc/i,
    /update[-_]?kyc/i,
    /pay[-_]?fine/i,
    /claim[-_]?bonus/i,
    /echallan/i,
    /urgent[-_]?login/i,
    /refund/i,
    /collect/i,
  ]);

  if (matchedTld || hyphenCount >= 2 || subdomainCount >= 2 || riskyPathTokens.length > 0) {
    const notes: string[] = [];
    if (matchedTld) notes.push(`high-abuse TLD (${matchedTld})`);
    if (hyphenCount >= 2) notes.push(`${hyphenCount} hyphens in domain`);
    if (subdomainCount >= 2) notes.push(`deep subdomain nesting`);
    if (riskyPathTokens.length > 0) {
      notes.push(`lure keywords in path (${riskyPathTokens.join(', ')})`);
    }
    const weight = matchedTld ? 26 : 16;
    checks.push({
      id: 'tld-path',
      label: 'Domain & path patterns',
      status: matchedTld || riskyPathTokens.length > 0 ? 'flagged' : 'warning',
      detail: `Detected ${notes.join(', ')}.`,
      weight,
      matchedTokens: riskyPathTokens,
    });
    totalWeight += weight;
  } else {
    checks.push({
      id: 'tld-path',
      label: 'Domain & path patterns',
      status: 'clear',
      detail: 'Standard domain structure without high-abuse TLD or phishing path lures.',
      weight: 0,
    });
  }

  const ruleScore = Math.min(96, totalWeight);
  const suggestedRisk: RuleAuditReport['suggestedRisk'] =
    ruleScore >= 55 ? 'HIGH' : ruleScore >= 24 ? 'MEDIUM' : 'LOW';

  const flaggedLabels = checks
    .filter((c) => c.status !== 'clear')
    .map((c) => c.label.toLowerCase());

  const summaryLine =
    flaggedLabels.length > 0
      ? `Rule engine flagged: ${flaggedLabels.join(', ')} (${ruleScore}/100).`
      : 'Rule engine found no structural red flags in the URL.';

  const promptContext = `RULE-BASED URL HEURISTICS (${ruleScore}/100):\n${checks
    .map((c) => `- [${c.status.toUpperCase()}] ${c.label}: ${c.detail}`)
    .join('\n')}`;

  return {
    mode: 'link',
    ruleScore,
    suggestedRisk,
    checks,
    summaryLine,
    promptContext,
  };
}

export function runMessageRuleChecks(text: string): RuleAuditReport {
  const trimmed = text.trim();
  const checks: RuleCheckItem[] = [];
  let totalWeight = 0;

  // 1. Urgency & panic deadlines
  const urgencyMatches = findMatches(trimmed, [
    /\burgent\b/i,
    /\bimmediately\b/i,
    /within\s+\d+\s+(?:hour|hours|hr|hrs|minute|minutes|min|mins)/i,
    /\btonight\b/i,
    /\btoday only\b/i,
    /\blast warning\b/i,
    /\bexpire[sd]?\b/i,
    /\bturant\b/i,
    /\babhi\b/i,
  ]);
  if (urgencyMatches.length > 0) {
    checks.push({
      id: 'urgency',
      label: 'Urgency & deadlines',
      status: 'flagged',
      detail: `Pressures fast action with phrases like "${urgencyMatches.join('", "')}".`,
      weight: 22,
      matchedTokens: urgencyMatches,
    });
    totalWeight += 22;
  } else {
    checks.push({
      id: 'urgency',
      label: 'Urgency & deadlines',
      status: 'clear',
      detail: 'No countdown deadlines or panic-inducing time pressure detected.',
      weight: 0,
    });
  }

  // 2. Threats, account freeze, or Digital Arrest coercion
  const threatMatches = findMatches(trimmed, [
    /digital arrest/i,
    /will be (?:blocked|suspended|disconnected|frozen|terminated)/i,
    /police dispatch/i,
    /arrest warrant/i,
    /illegal passports?/i,
    /\bnarcotics\b|\bmdma\b/i,
    /do not inform family/i,
    /stay on (?:skype|video) call/i,
    /legal action/i,
    /band ho jayega/i,
  ]);
  if (threatMatches.length > 0) {
    checks.push({
      id: 'threats',
      label: 'Threats & coercion',
      status: 'flagged',
      detail: `Uses intimidation or isolation cues (${threatMatches.join(', ')}).`,
      weight: 30,
      matchedTokens: threatMatches,
    });
    totalWeight += 30;
  } else {
    checks.push({
      id: 'threats',
      label: 'Threats & coercion',
      status: 'clear',
      detail: 'No arrest threats, isolation demands, or service-cutoff coercion.',
      weight: 0,
    });
  }

  // 3. OTP / PIN / Money / Remote Access requests
  const otpMoneyMatches = findMatches(trimmed, [
    /(?:share|send|enter|update|verify)[^.!?\n]{0,28}\b(?:otp|pin|cvv|password)\b/i,
    /\bupi pin\b/i,
    /\bqr code\b[^.!?\n]{0,35}\b(?:receive|claim|refund)/i,
    /\bcollect request\b/i,
    /(?:verification deposit|processing fee|prepaid[^.!?\n]{0,18}task)/i,
    /(?:transfer|pay|send)\s+(?:rs\.?|inr|₹)\s*[\d,]+/i,
    /\b(?:anydesk|teamviewer|quicksupport|rustdesk)\b/i,
  ]);
  if (otpMoneyMatches.length > 0) {
    checks.push({
      id: 'otp-money',
      label: 'OTP / PIN / payment demand',
      status: 'flagged',
      detail: `Requests sensitive codes, payment, or remote screen access (${otpMoneyMatches.join(', ')}).`,
      weight: 35,
      matchedTokens: otpMoneyMatches,
    });
    totalWeight += 35;
  } else {
    checks.push({
      id: 'otp-money',
      label: 'OTP / PIN / payment demand',
      status: 'clear',
      detail: 'No request for OTP, UPI PIN, verification fee, or remote-access app.',
      weight: 0,
    });
  }

  // 4. Too-good-to-be-true lottery / task-job offer
  const offerMatches = findMatches(trimmed, [
    /(?:won|win)\s+(?:rs\.?|inr|₹)\s*[\d,]+/i,
    /lucky draw|mega.*draw|lottery/i,
    /earn\s+(?:rs\.?|inr|₹)\s*[\d,–-]+\s*(?:daily|per day)/i,
    /liking youtube|rating hotels/i,
    /unlock your.*payout/i,
  ]);
  if (offerMatches.length > 0) {
    checks.push({
      id: 'prize-lure',
      label: 'Unrealistic prize / job lure',
      status: 'flagged',
      detail: `Promises unlikely payouts or prize winnings (${offerMatches.join(', ')}).`,
      weight: 26,
      matchedTokens: offerMatches,
    });
    totalWeight += 26;
  }

  // 5. Authority / Brand impersonation & embedded links
  const embeddedUrls = trimmed.match(/https?:\/\/[^\s"'<>]+/gi) ?? [];
  const brandMentions = findMatches(trimmed, [
    /\bhdfc\b|\bsbi\b|\bicici\b|\baxis bank\b/i,
    /\bcbi\b|\bcyber cell\b|\bcustoms\b|\brbi\b|\btrai\b/i,
    /\belectricity officer\b|\bparivahan\b|\be-?challan\b/i,
    /\bkbc\b|\bfedex\b|\bphonepe\b|\bpaytm\b/i,
  ]);

  let linkRiskSummary = '';
  let maxEmbeddedLinkScore = 0;
  if (embeddedUrls.length > 0) {
    const linkReports = embeddedUrls.slice(0, 2).map((u) => runLinkRuleChecks(u));
    maxEmbeddedLinkScore = Math.max(...linkReports.map((r) => r.ruleScore));
    linkRiskSummary = linkReports
      .map((r, i) => `${embeddedUrls[i]} -> ${r.summaryLine}`)
      .join(' ');
  }

  const hasPersonalPhoneAsk = /(?:call|whatsapp|contact)\s+(?:officer|number|on)?\s*(?:\+91[\s-]?)?[6-9]\d{9}\b/i.test(
    trimmed
  );

  if (maxEmbeddedLinkScore >= 24) {
    checks.push({
      id: 'embedded-link',
      label: 'Embedded link check',
      status: maxEmbeddedLinkScore >= 55 ? 'flagged' : 'warning',
      detail: linkRiskSummary || 'Message contains an unverified or lookalike URL.',
      weight: Math.min(35, Math.round(maxEmbeddedLinkScore * 0.6)),
      matchedTokens: embeddedUrls.slice(0, 2),
    });
    totalWeight += Math.min(35, Math.round(maxEmbeddedLinkScore * 0.6));
  } else if (brandMentions.length > 0 && (hasPersonalPhoneAsk || urgencyMatches.length > 0 || threatMatches.length > 0 || otpMoneyMatches.length > 0)) {
    checks.push({
      id: 'impersonation',
      label: 'Brand / authority impersonation',
      status: 'flagged',
      detail: `Invokes ${brandMentions.join(', ')} alongside pressure tactics or an informal mobile contact.`,
      weight: 22,
      matchedTokens: brandMentions,
    });
    totalWeight += 22;
  } else if (embeddedUrls.length > 0) {
    checks.push({
      id: 'embedded-link',
      label: 'Embedded link check',
      status: 'clear',
      detail: 'Embedded link uses standard structure without obvious lookalike patterns.',
      weight: 0,
    });
  } else {
    checks.push({
      id: 'impersonation',
      label: 'Impersonation & contact cues',
      status: 'clear',
      detail: 'No suspicious bank/police impersonation pattern detected.',
      weight: 0,
    });
  }

  const ruleScore = Math.min(96, totalWeight);
  const suggestedRisk: RuleAuditReport['suggestedRisk'] =
    ruleScore >= 55 ? 'HIGH' : ruleScore >= 22 ? 'MEDIUM' : 'LOW';

  const flaggedLabels = checks
    .filter((c) => c.status !== 'clear')
    .map((c) => c.label.toLowerCase());

  const summaryLine =
    flaggedLabels.length > 0
      ? `Rule engine flagged: ${flaggedLabels.join(', ')} (${ruleScore}/100).`
      : 'Rule engine found no common scam phrases or suspicious links.';

  const promptContext = `RULE-BASED MESSAGE HEURISTICS (${ruleScore}/100):\n${checks
    .map((c) => `- [${c.status.toUpperCase()}] ${c.label}: ${c.detail}`)
    .join('\n')}`;

  return {
    mode: 'message',
    ruleScore,
    suggestedRisk,
    checks,
    summaryLine,
    promptContext,
  };
}
