import { ExamplePreset, TestRecord } from '../types/analysis';

export const MESSAGE_EXAMPLES: ExamplePreset[] = [
  {
    id: 'kyc-scam',
    label: 'Bank KYC & OTP scam',
    mode: 'message',
    isSafe: false,
    riskTier: 'scam',
    content:
      'URGENT: Dear HDFC Bank customer, your account will be blocked within 2 hours because your PAN KYC is pending. Update immediately via http://hdfc-secure-kyc.xyz and share the 6-digit OTP sent to your mobile to keep your account active.',
  },
  {
    id: 'digital-arrest',
    label: '"Digital arrest" threat',
    mode: 'message',
    isSafe: false,
    riskTier: 'scam',
    content:
      'CBI CYBER CELL NOTICE: A parcel in your name containing illegal passports and narcotics was seized at Mumbai Customs. You are placed under Digital Arrest for 24 hours. Stay on Skype video call and do NOT inform family. Pay Rs. 45,000 verification deposit to avoid immediate police dispatch.',
  },
  {
    id: 'upi-collect',
    label: 'UPI refund / QR trap',
    mode: 'message',
    isSafe: false,
    riskTier: 'scam',
    content:
      'OLX Buyer: I have sent Rs. 12,500 via PhonePe! Tap the UPI Collect request link or scan my QR code and enter your UPI PIN within 5 minutes to RECEIVE the payment into your bank account.',
  },
  {
    id: 'suspicious-promo',
    label: 'Unverified cashback SMS',
    mode: 'message',
    isSafe: false,
    riskTier: 'suspicious',
    content:
      'Hi! Your loyalty points worth Rs. 1,450 are expiring this week. Complete a quick confirmation at https://bit.ly/3xClaimBonus99 before Friday to redeem your shopping voucher.',
  },
  {
    id: 'safe-delivery',
    label: 'Safe delivery update',
    mode: 'message',
    isSafe: true,
    riskTier: 'safe',
    content:
      'BlueDart Update: Your order #BD482910 is out for delivery today with our partner Rajesh. Share delivery code 4912 only in person when your package arrives. Need help? Visit bluedart.com/track.',
  },
];

export const LINK_EXAMPLES: ExamplePreset[] = [
  {
    id: 'lookalike-link',
    label: 'hdfc-secure-kyc.xyz',
    mode: 'link',
    isSafe: false,
    riskTier: 'scam',
    content: 'http://hdfc-secure-kyc.xyz/verify-otp',
  },
  {
    id: 'shortener-link',
    label: 'Shortened prize URL',
    mode: 'link',
    isSafe: false,
    riskTier: 'suspicious',
    content: 'https://bit.ly/3xClaimBonus99',
  },
  {
    id: 'safe-bank-link',
    label: 'Official bank URL',
    mode: 'link',
    isSafe: true,
    riskTier: 'safe',
    content: 'https://www.onlinesbi.sbi/personal',
  },
];

export interface PastComplaintScamCase {
  id: string;
  title: string;
  complaintContext: string;
  mode: 'message' | 'link';
  payloadText: string;
}

export const PAST_COMPLAINT_SCAMS: PastComplaintScamCase[] = [
  {
    id: 'past-electricity',
    title: 'Electricity Disconnection SMS',
    complaintContext: '2023–2025 utility cut-off & remote-access complaints',
    mode: 'message',
    payloadText:
      'URGENT: Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM because your previous month bill update is pending. Call Electricity Officer 9821044512 immediately.',
  },
  {
    id: 'past-digital-arrest',
    title: 'FedEx / Mumbai Customs "Digital Arrest"',
    complaintContext: '2024–2025 record I4C extortion complaints',
    mode: 'message',
    payloadText:
      'CBI CYBER CELL NOTICE: A FedEx parcel from Mumbai to Taiwan in your Aadhaar name was seized with 5 illegal passports and MDMA narcotics. You are under Digital Arrest for 24 hours. Stay on Skype video call, do NOT inform family, and transfer Rs. 45,000 RBI verification deposit.',
  },
  {
    id: 'past-task-job',
    title: 'WhatsApp / Telegram Prepaid Job Task',
    complaintContext: '2024–2025 part-time rating & prepaid deposit complaints',
    mode: 'message',
    payloadText:
      'Work from home part-time offer! Earn Rs. 2,500–8,000 daily by liking YouTube videos and rating hotels. Message our Telegram receptionist now and complete the Rs. 1,000 prepaid merchant task to unlock your Rs. 3,400 payout.',
  },
  {
    id: 'past-upi-collect',
    title: 'OLX / Marketplace UPI Collect Trap',
    complaintContext: 'High-volume UPI PIN / QR refund complaints',
    mode: 'message',
    payloadText:
      'OLX Buyer: I have sent Rs. 12,500 via PhonePe! Tap the UPI Collect request link or scan my QR code and enter your UPI PIN within 5 minutes to RECEIVE the payment into your bank account.',
  },
  {
    id: 'past-bank-kyc-url',
    title: 'Fake Bank PAN / KYC Phishing Link',
    complaintContext: 'Lookalike banking credential-harvesting complaints',
    mode: 'link',
    payloadText: 'http://hdfc-secure-kyc.xyz/verify-otp',
  },
  {
    id: 'past-echallan-url',
    title: 'Fake Traffic E-Challan Lookalike Link',
    complaintContext: '2025 SMS/WhatsApp fake challan phishing complaints',
    mode: 'link',
    payloadText: 'https://parivahan-echallan-verify.top/pay-fine-now',
  },
];

export function buildSampleHistoryRecords(): TestRecord[] {
  const now = Date.now();
  return [
    {
      id: `sample-1-${now}`,
      timestamp: new Date(now - 12 * 60000).toISOString(),
      mode: 'message',
      label: MESSAGE_EXAMPLES[0].content,
      textSnapshot: MESSAGE_EXAMPLES[0].content,
      result: {
        verdict: 'HIGH',
        confidence: 94,
        summary:
          'This message shows strong signs of a bank impersonation phishing scam trying to steal your OTP and login details.',
        category: 'Bank KYC impersonation scam',
        evidence: [
          {
            title: 'Artificial 2-hour deadline',
            explanation:
              'Threatens immediate account suspension within 2 hours to panic you into acting without checking with your bank.',
            severity: 'HIGH',
          },
          {
            title: 'Asks for your 6-digit OTP',
            explanation:
              'Real banks never ask customers to share an OTP over SMS, links, or phone calls to complete KYC.',
            severity: 'HIGH',
          },
          {
            title: 'Unverified lookalike link',
            explanation:
              'Uses "hdfc-secure-kyc.xyz" instead of the official hdfcbank.com domain.',
            severity: 'HIGH',
          },
        ],
        highlighted_phrases: [
          { text: 'URGENT:', type: 'urgency' },
          { text: 'HDFC Bank', type: 'impersonation' },
          { text: 'your account will be blocked within 2 hours', type: 'threat' },
          { text: 'http://hdfc-secure-kyc.xyz', type: 'link' },
          { text: 'share the 6-digit OTP', type: 'otp_request' },
        ],
        signal_scores: [
          { name: 'Urgency', score: 92 },
          { name: 'Impersonation', score: 88 },
          { name: 'Payment / OTP request', score: 96 },
          { name: 'Link risk', score: 91 },
        ],
        recommended_actions: [
          'Do not tap the link or share any OTP, PIN, or card details.',
          'Verify your KYC status directly inside your official bank mobile app or helpline.',
          'Report the SMS sender and link at cybercrime.gov.in or call 1930.',
        ],
        limitations:
          'Analysis is based solely on the message wording; TruthLens did not open the embedded link.',
      },
    },
    {
      id: `sample-2-${now}`,
      timestamp: new Date(now - 6 * 60000).toISOString(),
      mode: 'link',
      label: LINK_EXAMPLES[0].content,
      textSnapshot: '',
      result: {
        verdict: 'HIGH',
        confidence: 92,
        summary:
          'This link combines a misspelled bank lookalike domain, a high-risk ".xyz" extension, and unencrypted HTTP.',
        category: 'Suspicious lookalike phishing URL',
        evidence: [
          {
            title: 'Impersonates HDFC Bank',
            explanation:
              'Uses "hdfc-secure-kyc" instead of the real official domain (hdfcbank.com).',
            severity: 'HIGH',
          },
          {
            title: 'Missing HTTPS encryption',
            explanation:
              'Starts with "http://" rather than "https://", which legitimate banking portals never do.',
            severity: 'HIGH',
          },
        ],
        highlighted_phrases: [],
        signal_scores: [
          { name: 'Lookalike / brand risk', score: 94 },
          { name: 'Domain & TLD risk', score: 89 },
          { name: 'Transport security', score: 90 },
        ],
        recommended_actions: [
          'Do not open this link or enter any personal or banking information.',
          'Type your bank’s official website address manually or use its verified mobile app.',
          'Report phishing URLs to cybercrime.gov.in.',
        ],
        limitations:
          'TruthLens inspected the URL structure and network checks without rendering webpage HTML.',
        domain_intel: {
          hostname: 'hdfc-secure-kyc.xyz',
          protocol: 'http',
          usesHttps: false,
          dnsResolves: false,
          isHomograph: false,
          isShortener: false,
          sslStatus: 'none',
          notes: ['Connection is unencrypted HTTP (missing HTTPS).'],
        },
      },
    },
    {
      id: `sample-3-${now}`,
      timestamp: new Date(now - 2 * 60000).toISOString(),
      mode: 'message',
      label: MESSAGE_EXAMPLES[4].content,
      textSnapshot: MESSAGE_EXAMPLES[4].content,
      result: {
        verdict: 'LOW',
        confidence: 86,
        summary:
          'This looks like a standard delivery notification with no payment demands, threats, or suspicious links.',
        category: 'Appears legitimate notification',
        evidence: [
          {
            title: 'No request for money or bank OTP',
            explanation:
              'Explicitly instructs you to share the delivery code only in person when the package arrives.',
            severity: 'LOW',
          },
          {
            title: 'Official domain referenced',
            explanation:
              'Points to bluedart.com rather than a shortened or misspelled lookalike domain.',
            severity: 'LOW',
          },
        ],
        highlighted_phrases: [],
        signal_scores: [
          { name: 'Urgency', score: 8 },
          { name: 'Impersonation', score: 12 },
          { name: 'Payment / OTP request', score: 5 },
          { name: 'Link risk', score: 10 },
        ],
        recommended_actions: [
          'Verify inside your shopping app that you actually placed an order expecting delivery today.',
          'Only share the 4-digit delivery PIN face-to-face once the parcel is in your hands.',
        ],
        limitations:
          'Based only on message wording; TruthLens cannot verify whether order #BD482910 belongs to your real shipment.',
      },
    },
  ];
}
