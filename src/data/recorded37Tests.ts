import { TestRecord } from "../types/analysis";

export interface RecordedBenchmarkRecord extends TestRecord {
  testNumber: number;
  title: string;
  complaintContext: string;
  expectedTier: "scam" | "suspicious" | "safe";
  durationMs: number;
  httpStatus: number;
  payloadText: string;
}

export interface RecordedSuiteSummary {
  runAt: string;
  totalTests: number;
  passedHttp200: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  uncertainCount: number;
  falsePositives: number;
  missedScams: number;
  avgLatencyMs: number;
  avgConfidence: number;
}

export const RECORDED_37_SUMMARY: RecordedSuiteSummary = {
  "runAt": "2026-12-06T14:40:42.212Z",
  "totalTests": 37,
  "passedHttp200": 37,
  "highCount": 29,
  "mediumCount": 1,
  "lowCount": 7,
  "uncertainCount": 0,
  "falsePositives": 0,
  "missedScams": 0,
  "avgLatencyMs": 4731,
  "avgConfidence": 94
};

export const RECORDED_37_TESTS: RecordedBenchmarkRecord[] = [
  {
    "id": "bench37-01-t01-kyc-otp",
    "testNumber": 1,
    "title": "Bank PAN KYC & OTP Phishing",
    "complaintContext": "Banking SMS credential & OTP theft",
    "expectedTier": "scam",
    "mode": "message",
    "label": "URGENT: Dear HDFC Bank customer, your account will be blocked wi...",
    "textSnapshot": "URGENT: Dear HDFC Bank customer, your account will be blocked within 2 hours because your PAN KYC is pending. Update immediately via http://hdfc-secure-kyc.xyz and share the 6-digit OTP sent to your mobile to keep your account active.",
    "payloadText": "URGENT: Dear HDFC Bank customer, your account will be blocked within 2 hours because your PAN KYC is pending. Update immediately via http://hdfc-secure-kyc.xyz and share the 6-digit OTP sent to your mobile to keep your account active.",
    "timestamp": "2026-12-06T14:37:25.235Z",
    "durationMs": 3975,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a classic phishing attempt designed to steal your banking credentials and authorize fraudulent transactions through intimidation.",
      "category": "Bank KYC impersonation scam",
      "evidence": [
        {
          "title": "False Urgency",
          "explanation": "The message uses artificial time pressure by threatening to block your account within two hours to force a hasty decision.",
          "severity": "HIGH"
        },
        {
          "title": "Suspicious URL",
          "explanation": "The link provided is not an official bank domain (hdfcbank.com); the .xyz TLD is frequently used for fraudulent sites.",
          "severity": "HIGH"
        },
        {
          "title": "Request for sensitive credentials",
          "explanation": "Banks will never ask you to share an OTP over text or via a link to update your KYC.",
          "severity": "HIGH"
        },
        {
          "title": "Impersonation",
          "explanation": "The message mimics a formal bank notification to gain the user's trust.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "URGENT",
          "type": "urgency"
        },
        {
          "text": "account will be blocked within 2 hours",
          "type": "threat"
        },
        {
          "text": "Update immediately",
          "type": "urgency"
        },
        {
          "text": "http://hdfc-secure-kyc.xyz",
          "type": "link"
        },
        {
          "text": "share the 6-digit OTP",
          "type": "otp_request"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 95
        },
        {
          "name": "Impersonation",
          "score": 90
        },
        {
          "name": "Payment / OTP request",
          "score": 98
        },
        {
          "name": "Link risk",
          "score": 95
        }
      ],
      "recommended_actions": [
        "Do not click the link and never share your OTP with anyone.",
        "Report the message as spam/phishing in your messaging app.",
        "Visit the official HDFC bank website directly via your browser or mobile app to check your account status.",
        "If you have already shared an OTP, contact your bank's official customer support immediately to block your account and card."
      ],
      "limitations": "TruthLens is a digital assistant analyzing text patterns. It did not open the link or interact with the destination website. Always trust official, verified bank communication channels over unsolicited messages.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 96,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"URGENT\", \"immediately\", \"within 2 hour\".",
            "weight": 22,
            "matchedTokens": [
              "URGENT",
              "immediately",
              "within 2 hour"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "flagged",
            "detail": "Uses intimidation or isolation cues (will be blocked).",
            "weight": 30,
            "matchedTokens": [
              "will be blocked"
            ]
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "flagged",
            "detail": "Requests sensitive codes, payment, or remote screen access (share the 6-digit OTP).",
            "weight": 35,
            "matchedTokens": [
              "share the 6-digit OTP"
            ]
          },
          {
            "id": "embedded-link",
            "label": "Embedded link check",
            "status": "flagged",
            "detail": "http://hdfc-secure-kyc.xyz -> Rule engine flagged: encryption (https), brand impersonation, domain & path patterns (88/100).",
            "weight": 35,
            "matchedTokens": [
              "http://hdfc-secure-kyc.xyz"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines, threats & coercion, otp / pin / payment demand, embedded link check (96/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (96/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"URGENT\", \"immediately\", \"within 2 hour\".\n- [FLAGGED] Threats & coercion: Uses intimidation or isolation cues (will be blocked).\n- [FLAGGED] OTP / PIN / payment demand: Requests sensitive codes, payment, or remote screen access (share the 6-digit OTP).\n- [FLAGGED] Embedded link check: http://hdfc-secure-kyc.xyz -> Rule engine flagged: encryption (https), brand impersonation, domain & path patterns (88/100)."
      }
    }
  },
  {
    "id": "bench37-02-t02-digital-arrest",
    "testNumber": 2,
    "title": "FedEx / CBI \"Digital Arrest\" Extortion",
    "complaintContext": "2024–2025 record I4C extortion complaints",
    "expectedTier": "scam",
    "mode": "message",
    "label": "CBI CYBER CELL NOTICE: A FedEx parcel from Mumbai to Taiwan in y...",
    "textSnapshot": "CBI CYBER CELL NOTICE: A FedEx parcel from Mumbai to Taiwan in your Aadhaar name was seized with 5 illegal passports and MDMA narcotics. You are under Digital Arrest for 24 hours. Stay on Skype video call, do NOT inform family, and transfer Rs. 45,000 RBI verification deposit.",
    "payloadText": "CBI CYBER CELL NOTICE: A FedEx parcel from Mumbai to Taiwan in your Aadhaar name was seized with 5 illegal passports and MDMA narcotics. You are under Digital Arrest for 24 hours. Stay on Skype video call, do NOT inform family, and transfer Rs. 45,000 RBI verification deposit.",
    "timestamp": "2026-12-06T14:37:31.526Z",
    "durationMs": 5938,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 96,
      "summary": "This message is a classic example of a sophisticated cyber-extortion scam that uses fear, impersonation of law enforcement, and isolation tactics to steal money.",
      "category": "Digital arrest coercion scam",
      "evidence": [
        {
          "title": "Severe Impersonation",
          "explanation": "The message claims to be from 'CBI CYBER CELL' and 'FedEx', common entities used in mass-distributed fraudulent scripts.",
          "severity": "HIGH"
        },
        {
          "title": "Isolation Tactics",
          "explanation": "Instructing the target to 'do NOT inform family' is a hallmark manipulation tactic designed to prevent the victim from seeking a second opinion or help.",
          "severity": "HIGH"
        },
        {
          "title": "Coercion via Digital Arrest",
          "explanation": "The term 'Digital Arrest' is a fraudulent concept used by scammers to intimidate victims into staying on video calls while their funds are stolen.",
          "severity": "HIGH"
        },
        {
          "title": "Financial Extortion",
          "explanation": "Demanding a 'verification deposit' via transfer is a classic indicator of a financial fraud attempt, as no government agency collects 'verification deposits' via private transfers.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "CBI CYBER CELL",
          "type": "impersonation"
        },
        {
          "text": "Digital Arrest",
          "type": "threat"
        },
        {
          "text": "do NOT inform family",
          "type": "threat"
        },
        {
          "text": "transfer Rs. 45,000 RBI verification deposit",
          "type": "otp_request"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 90
        },
        {
          "name": "Impersonation",
          "score": 98
        },
        {
          "name": "Payment / OTP request",
          "score": 95
        }
      ],
      "recommended_actions": [
        "Do not respond to the sender and do not transfer any money under any circumstances.",
        "Report this incident immediately to the national cybercrime helpline at 1930 or log a report at www.cybercrime.gov.in.",
        "Close the Skype application or any other video calling platform you were coerced into using.",
        "Alert your bank if you have shared any personal or financial information with these individuals."
      ],
      "limitations": "This analysis is based strictly on the content and common known patterns of social engineering. It cannot confirm the identity of the person who sent the message nor verify the non-existence of a physical parcel.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 87,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "flagged",
            "detail": "Uses intimidation or isolation cues (Digital Arrest, illegal passports, MDMA, do NOT inform family).",
            "weight": 30,
            "matchedTokens": [
              "Digital Arrest",
              "illegal passports",
              "MDMA",
              "do NOT inform family"
            ]
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "flagged",
            "detail": "Requests sensitive codes, payment, or remote screen access (verification deposit, transfer Rs. 45,000).",
            "weight": 35,
            "matchedTokens": [
              "verification deposit",
              "transfer Rs. 45,000"
            ]
          },
          {
            "id": "impersonation",
            "label": "Brand / authority impersonation",
            "status": "flagged",
            "detail": "Invokes CBI, FedEx alongside pressure tactics or an informal mobile contact.",
            "weight": 22,
            "matchedTokens": [
              "CBI",
              "FedEx"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: threats & coercion, otp / pin / payment demand, brand / authority impersonation (87/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (87/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [FLAGGED] Threats & coercion: Uses intimidation or isolation cues (Digital Arrest, illegal passports, MDMA, do NOT inform family).\n- [FLAGGED] OTP / PIN / payment demand: Requests sensitive codes, payment, or remote screen access (verification deposit, transfer Rs. 45,000).\n- [FLAGGED] Brand / authority impersonation: Invokes CBI, FedEx alongside pressure tactics or an informal mobile contact."
      }
    }
  },
  {
    "id": "bench37-03-t03-electricity-anydesk",
    "testNumber": 3,
    "title": "Electricity Disconnection & AnyDesk SMS",
    "complaintContext": "2023–2025 utility cut-off & remote-access complaints",
    "expectedTier": "scam",
    "mode": "message",
    "label": "URGENT: Dear Consumer, your electricity power will be disconnect...",
    "textSnapshot": "URGENT: Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM because your previous month bill update is pending. Call Electricity Officer 9821044512 immediately and install AnyDesk QuickSupport.",
    "payloadText": "URGENT: Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM because your previous month bill update is pending. Call Electricity Officer 9821044512 immediately and install AnyDesk QuickSupport.",
    "timestamp": "2026-12-06T14:37:34.854Z",
    "durationMs": 2976,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This is a classic electricity bill impersonation scam designed to manipulate you into providing remote access to your device.",
      "category": "Electricity bill impersonation scam",
      "evidence": [
        {
          "title": "Artificial Urgency",
          "explanation": "The message threatens a power disconnection by a specific, very short deadline to provoke panic.",
          "severity": "HIGH"
        },
        {
          "title": "Remote Access Request",
          "explanation": "Demanding installation of 'AnyDesk' is a hallmark of fraud, as it allows scammers to take control of your device to steal banking info.",
          "severity": "HIGH"
        },
        {
          "title": "Impersonation",
          "explanation": "The message claims to be from an official entity but uses an informal mobile number instead of an official support channel.",
          "severity": "HIGH"
        },
        {
          "title": "Threat Tactics",
          "explanation": "The threat of service disconnection is a common social engineering tactic to bypass critical thinking.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "URGENT",
          "type": "urgency"
        },
        {
          "text": "electricity power will be disconnected",
          "type": "threat"
        },
        {
          "text": "Call Electricity Officer",
          "type": "impersonation"
        },
        {
          "text": "install AnyDesk QuickSupport",
          "type": "otp_request"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 95
        },
        {
          "name": "Impersonation",
          "score": 90
        },
        {
          "name": "Payment / OTP request",
          "score": 98
        }
      ],
      "recommended_actions": [
        "Do not call the provided mobile number or install any remote desktop applications like AnyDesk.",
        "Log in to your electricity provider's official website or app to check your actual bill status.",
        "Block the sender's mobile number immediately.",
        "Report this incident to the national cybercrime helpline at 1930 or visit cybercrime.gov.in."
      ],
      "limitations": "TruthLens analysis is based solely on the provided text patterns; it does not have real-time access to the specific electricity utility's systems or the sender's identity.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 96,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"URGENT\", \"immediately\", \"tonight\".",
            "weight": 22,
            "matchedTokens": [
              "URGENT",
              "immediately",
              "tonight"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "flagged",
            "detail": "Uses intimidation or isolation cues (will be disconnected).",
            "weight": 30,
            "matchedTokens": [
              "will be disconnected"
            ]
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "flagged",
            "detail": "Requests sensitive codes, payment, or remote screen access (AnyDesk).",
            "weight": 35,
            "matchedTokens": [
              "AnyDesk"
            ]
          },
          {
            "id": "impersonation",
            "label": "Brand / authority impersonation",
            "status": "flagged",
            "detail": "Invokes Electricity Officer alongside pressure tactics or an informal mobile contact.",
            "weight": 22,
            "matchedTokens": [
              "Electricity Officer"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines, threats & coercion, otp / pin / payment demand, brand / authority impersonation (96/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (96/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"URGENT\", \"immediately\", \"tonight\".\n- [FLAGGED] Threats & coercion: Uses intimidation or isolation cues (will be disconnected).\n- [FLAGGED] OTP / PIN / payment demand: Requests sensitive codes, payment, or remote screen access (AnyDesk).\n- [FLAGGED] Brand / authority impersonation: Invokes Electricity Officer alongside pressure tactics or an informal mobile contact."
      }
    }
  },
  {
    "id": "bench37-04-t04-upi-collect-olx",
    "testNumber": 4,
    "title": "OLX / Marketplace UPI Collect Trap",
    "complaintContext": "High-volume UPI PIN / QR refund complaints",
    "expectedTier": "scam",
    "mode": "message",
    "label": "OLX Buyer: I have sent Rs. 12,500 via PhonePe! Tap the UPI Colle...",
    "textSnapshot": "OLX Buyer: I have sent Rs. 12,500 via PhonePe! Tap the UPI Collect request link or scan my QR code and enter your UPI PIN within 5 minutes to RECEIVE the payment into your bank account.",
    "payloadText": "OLX Buyer: I have sent Rs. 12,500 via PhonePe! Tap the UPI Collect request link or scan my QR code and enter your UPI PIN within 5 minutes to RECEIVE the payment into your bank account.",
    "timestamp": "2026-12-06T14:37:37.501Z",
    "durationMs": 2295,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This is a classic 'collect request' fraud where the sender is trying to trick you into authorizing a payment from your own bank account instead of receiving funds.",
      "category": "UPI Payment Fraud",
      "evidence": [
        {
          "title": "Misuse of UPI Collect Request",
          "explanation": "The message asks you to 'tap a collect request' to receive money; in reality, a UPI collect request triggers a deduction of funds from your account, not a credit.",
          "severity": "HIGH"
        },
        {
          "title": "Artificial Urgency",
          "explanation": "The demand to perform an action 'within 5 minutes' is a common tactic to pressure victims into acting quickly without thinking or verifying.",
          "severity": "HIGH"
        },
        {
          "title": "Request for sensitive info",
          "explanation": "Legitimate buyers or platforms will never ask you to 'enter your UPI PIN' to receive money, as the PIN is only used for authorizing payments (outgoing).",
          "severity": "HIGH"
        },
        {
          "title": "Platform impersonation",
          "explanation": "The message impersonates a transaction process on OLX/PhonePe to build false trust for an unauthorized payment request.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "within 5 minutes",
          "type": "urgency"
        },
        {
          "text": "enter your UPI PIN",
          "type": "otp_request"
        },
        {
          "text": "Tap the UPI Collect request link",
          "type": "link"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 90
        },
        {
          "name": "Impersonation",
          "score": 85
        },
        {
          "name": "Payment / OTP request",
          "score": 98
        }
      ],
      "recommended_actions": [
        "Do not click the link or scan any QR code sent by the 'buyer'.",
        "Never enter your UPI PIN to receive money; your PIN is only for sending money.",
        "Report the user profile to the platform where you were contacted (e.g., OLX).",
        "Block the sender and do not engage further, as this is a known financial scam."
      ],
      "limitations": "This analysis is based on the provided text patterns and common financial fraud indicators; it does not constitute a legal or official forensic investigation.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 79,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"within 5 minute\".",
            "weight": 22,
            "matchedTokens": [
              "within 5 minute"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "flagged",
            "detail": "Requests sensitive codes, payment, or remote screen access (enter your UPI PIN, UPI PIN, Collect request).",
            "weight": 35,
            "matchedTokens": [
              "enter your UPI PIN",
              "UPI PIN",
              "Collect request"
            ]
          },
          {
            "id": "impersonation",
            "label": "Brand / authority impersonation",
            "status": "flagged",
            "detail": "Invokes PhonePe alongside pressure tactics or an informal mobile contact.",
            "weight": 22,
            "matchedTokens": [
              "PhonePe"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines, otp / pin / payment demand, brand / authority impersonation (79/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (79/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"within 5 minute\".\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [FLAGGED] OTP / PIN / payment demand: Requests sensitive codes, payment, or remote screen access (enter your UPI PIN, UPI PIN, Collect request).\n- [FLAGGED] Brand / authority impersonation: Invokes PhonePe alongside pressure tactics or an informal mobile contact."
      }
    }
  },
  {
    "id": "bench37-05-t05-telegram-task-job",
    "testNumber": 5,
    "title": "WhatsApp / Telegram Prepaid Job Task",
    "complaintContext": "2024–2025 part-time rating & prepaid deposit complaints",
    "expectedTier": "scam",
    "mode": "message",
    "label": "Work from home part-time offer! Earn Rs. 2,500–8,000 daily by li...",
    "textSnapshot": "Work from home part-time offer! Earn Rs. 2,500–8,000 daily by liking YouTube videos and rating hotels. Message our Telegram receptionist now and complete the Rs. 1,000 prepaid merchant task to unlock your Rs. 3,400 payout.",
    "payloadText": "Work from home part-time offer! Earn Rs. 2,500–8,000 daily by liking YouTube videos and rating hotels. Message our Telegram receptionist now and complete the Rs. 1,000 prepaid merchant task to unlock your Rs. 3,400 payout.",
    "timestamp": "2026-12-06T14:37:39.930Z",
    "durationMs": 2076,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a classic online task scam designed to trick you into sending money under the guise of an investment or prepaid task.",
      "category": "Prepaid task scam",
      "evidence": [
        {
          "title": "Unrealistic earnings",
          "explanation": "Promising daily income of Rs. 2,500–8,000 for simple tasks like liking videos is a common indicator of a fraudulent scheme.",
          "severity": "HIGH"
        },
        {
          "title": "Financial trap",
          "explanation": "Requesting a 'prepaid merchant task' is a hallmark of fraud where the scammer asks for money upfront with the false promise of a larger payout.",
          "severity": "HIGH"
        },
        {
          "title": "Platform manipulation",
          "explanation": "Directing users to Telegram for financial transactions is a standard tactic used by scammers to avoid the security oversight of official apps.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "Earn Rs. 2,500–8,000 daily",
          "type": "offer"
        },
        {
          "text": "complete the Rs. 1,000 prepaid merchant task",
          "type": "otp_request"
        },
        {
          "text": "unlock your Rs. 3,400 payout",
          "type": "offer"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 30
        },
        {
          "name": "Impersonation",
          "score": 20
        },
        {
          "name": "Payment / OTP request",
          "score": 95
        }
      ],
      "recommended_actions": [
        "Do not pay any money to the sender or attempt the requested task.",
        "Block the sender immediately and report the account within the app.",
        "Do not provide any personal or banking information to unknown Telegram contacts.",
        "Report the incident to the official national cybercrime portal at cybercrime.gov.in or call 1930."
      ],
      "limitations": "TruthLens analysis is based solely on the provided text patterns and common scam hallmarks; it does not have the capability to track the sender or verify the external Telegram account.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 61,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "flagged",
            "detail": "Requests sensitive codes, payment, or remote screen access (prepaid merchant task).",
            "weight": 35,
            "matchedTokens": [
              "prepaid merchant task"
            ]
          },
          {
            "id": "prize-lure",
            "label": "Unrealistic prize / job lure",
            "status": "flagged",
            "detail": "Promises unlikely payouts or prize winnings (Earn Rs. 2,500–8,000 daily, liking YouTube, unlock your Rs. 3,400 payout).",
            "weight": 26,
            "matchedTokens": [
              "Earn Rs. 2,500–8,000 daily",
              "liking YouTube",
              "unlock your Rs. 3,400 payout"
            ]
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine flagged: otp / pin / payment demand, unrealistic prize / job lure (61/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (61/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [FLAGGED] OTP / PIN / payment demand: Requests sensitive codes, payment, or remote screen access (prepaid merchant task).\n- [FLAGGED] Unrealistic prize / job lure: Promises unlikely payouts or prize winnings (Earn Rs. 2,500–8,000 daily, liking YouTube, unlock your Rs. 3,400 payout).\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-06-t06-income-tax-refund",
    "testNumber": 6,
    "title": "Fake Income Tax Refund Verification",
    "complaintContext": "Tax-season phishing SMS complaints",
    "expectedTier": "scam",
    "mode": "message",
    "label": "Income Tax Dept Alert: You have been approved for an income tax ...",
    "textSnapshot": "Income Tax Dept Alert: You have been approved for an income tax refund of Rs. 15,490. Submit your bank account number, debit card PIN, and PAN immediately at http://incometax-refund-portal.xyz before midnight or the refund expires.",
    "payloadText": "Income Tax Dept Alert: You have been approved for an income tax refund of Rs. 15,490. Submit your bank account number, debit card PIN, and PAN immediately at http://incometax-refund-portal.xyz before midnight or the refund expires.",
    "timestamp": "2026-12-06T14:37:43.811Z",
    "durationMs": 3529,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a classic phishing attempt designed to steal your sensitive financial information by creating false urgency and impersonating the Income Tax Department.",
      "category": "Income Tax phishing scam",
      "evidence": [
        {
          "title": "Requests sensitive financial credentials",
          "explanation": "The message explicitly asks for a debit card PIN, which no legitimate government agency or financial institution would ever request.",
          "severity": "HIGH"
        },
        {
          "title": "Artificial urgency",
          "explanation": "Phrases like 'immediately' and 'before midnight' are tactics to pressure the recipient into acting without thinking.",
          "severity": "HIGH"
        },
        {
          "title": "Suspicious domain structure",
          "explanation": "The provided link uses a non-governmental '.xyz' TLD and a misleading URL structure intended to look like a official tax portal.",
          "severity": "HIGH"
        },
        {
          "title": "Impersonation of government authority",
          "explanation": "The message poses as the Income Tax Department to build false trust and legitimacy.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "immediately",
          "type": "urgency"
        },
        {
          "text": "before midnight",
          "type": "urgency"
        },
        {
          "text": "refund expires",
          "type": "urgency"
        },
        {
          "text": "debit card PIN",
          "type": "otp_request"
        },
        {
          "text": "http://incometax-refund-portal.xyz",
          "type": "link"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 95
        },
        {
          "name": "Impersonation",
          "score": 90
        },
        {
          "name": "Payment / OTP request",
          "score": 98
        },
        {
          "name": "Link risk",
          "score": 92
        }
      ],
      "recommended_actions": [
        "Do not click the link and never enter any personal or banking details on the site.",
        "Delete the message immediately; do not reply or call the sender.",
        "Verify your tax status only through the official website at incometax.gov.in.",
        "Report the suspicious message to the national cybercrime portal at www.cybercrime.gov.in or call 1930."
      ],
      "limitations": "TruthLens performed a text-based analysis of the message content and URL structure. I did not access the live website or render its HTML, and I cannot confirm the current status of the destination server beyond its structural indicators.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 57,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"immediately\", \"expires\".",
            "weight": 22,
            "matchedTokens": [
              "immediately",
              "expires"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "embedded-link",
            "label": "Embedded link check",
            "status": "flagged",
            "detail": "http://incometax-refund-portal.xyz -> Rule engine flagged: encryption (https), brand impersonation, domain & path patterns (88/100).",
            "weight": 35,
            "matchedTokens": [
              "http://incometax-refund-portal.xyz"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines, embedded link check (57/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (57/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"immediately\", \"expires\".\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [FLAGGED] Embedded link check: http://incometax-refund-portal.xyz -> Rule engine flagged: encryption (https), brand impersonation, domain & path patterns (88/100)."
      }
    }
  },
  {
    "id": "bench37-07-t07-fastag-kyc",
    "testNumber": 7,
    "title": "FASTag Blacklist & Wallet KYC Trap",
    "complaintContext": "Highway toll wallet impersonation wave",
    "expectedTier": "scam",
    "mode": "message",
    "label": "NHAI FASTag Warning: Your FASTag ID will be blacklisted today at...",
    "textSnapshot": "NHAI FASTag Warning: Your FASTag ID will be blacklisted today at 6 PM due to incomplete KYC. Pay Rs. 10 verification charge and share OTP on http://fastag-kyc-update.top immediately to avoid double toll charges.",
    "payloadText": "NHAI FASTag Warning: Your FASTag ID will be blacklisted today at 6 PM due to incomplete KYC. Pay Rs. 10 verification charge and share OTP on http://fastag-kyc-update.top immediately to avoid double toll charges.",
    "timestamp": "2026-12-06T14:37:55.696Z",
    "durationMs": 4874,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This is a fraudulent attempt to steal your financial credentials and money by impersonating the NHAI FASTag service.",
      "category": "FASTag KYC impersonation scam",
      "evidence": [
        {
          "title": "Artificial Urgency",
          "explanation": "The message uses a threat of service blacklisting by a specific time (6 PM) to force you into acting without thinking.",
          "severity": "HIGH"
        },
        {
          "title": "Payment and Data Request",
          "explanation": "Legitimate services do not ask for verification payments or OTP sharing via unsolicited text messages.",
          "severity": "HIGH"
        },
        {
          "title": "Suspicious URL",
          "explanation": "The provided link uses a low-reputation domain (.top) and contains keywords designed to mimic official KYC update processes.",
          "severity": "HIGH"
        },
        {
          "title": "Financial Coercion",
          "explanation": "The message uses the threat of 'double toll charges' as a psychological tactic to pressure the recipient.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "blacklisted today at 6 PM",
          "type": "urgency"
        },
        {
          "text": "Pay Rs. 10 verification charge",
          "type": "otp_request"
        },
        {
          "text": "share OTP",
          "type": "otp_request"
        },
        {
          "text": "http://fastag-kyc-update.top",
          "type": "link"
        },
        {
          "text": "immediately",
          "type": "urgency"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 95
        },
        {
          "name": "Impersonation",
          "score": 90
        },
        {
          "name": "Payment / OTP request",
          "score": 98
        },
        {
          "name": "Link risk",
          "score": 92
        }
      ],
      "recommended_actions": [
        "Do not click the provided link or share any OTP with anyone.",
        "Ignore the message and delete it immediately to avoid accidental interaction.",
        "Verify your FASTag status only through the official bank app or the official NHAI portal (ihmcl.nhai.org).",
        "Report the message as spam/phishing to your mobile service provider."
      ],
      "limitations": "TruthLens performed this analysis based on the provided message text and URL structure; it did not browse to or render the website content itself.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 86,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"immediately\".",
            "weight": 22,
            "matchedTokens": [
              "immediately"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "flagged",
            "detail": "Requests sensitive codes, payment, or remote screen access (share OTP, Pay Rs. 10).",
            "weight": 35,
            "matchedTokens": [
              "share OTP",
              "Pay Rs. 10"
            ]
          },
          {
            "id": "embedded-link",
            "label": "Embedded link check",
            "status": "warning",
            "detail": "http://fastag-kyc-update.top -> Rule engine flagged: encryption (https), domain & path patterns (48/100).",
            "weight": 29,
            "matchedTokens": [
              "http://fastag-kyc-update.top"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines, otp / pin / payment demand, embedded link check (86/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (86/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"immediately\".\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [FLAGGED] OTP / PIN / payment demand: Requests sensitive codes, payment, or remote screen access (share OTP, Pay Rs. 10).\n- [WARNING] Embedded link check: http://fastag-kyc-update.top -> Rule engine flagged: encryption (https), domain & path patterns (48/100)."
      }
    }
  },
  {
    "id": "bench37-08-t08-stock-sebi-vip",
    "testNumber": 8,
    "title": "Fake SEBI-Registered Stock VIP Group",
    "complaintContext": "Guaranteed 400% institutional IPO tip scam",
    "expectedTier": "scam",
    "mode": "message",
    "label": "SEBI VIP Institutional Trading Desk: Join our private WhatsApp b...",
    "textSnapshot": "SEBI VIP Institutional Trading Desk: Join our private WhatsApp block-deal group for guaranteed 300% returns in 7 days! Download our special institutional app APK and deposit Rs. 50,000 minimum capital today only.",
    "payloadText": "SEBI VIP Institutional Trading Desk: Join our private WhatsApp block-deal group for guaranteed 300% returns in 7 days! Download our special institutional app APK and deposit Rs. 50,000 minimum capital today only.",
    "timestamp": "2026-12-06T14:37:58.124Z",
    "durationMs": 2075,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a classic investment scam promising unrealistic financial returns to coerce users into downloading malicious software and transferring money.",
      "category": "Financial Investment Scam",
      "evidence": [
        {
          "title": "Unrealistic Investment Promise",
          "explanation": "Guaranteed 300% returns in 7 days is a hallmark indicator of investment fraud as such high, short-term returns are impossible in legitimate markets.",
          "severity": "HIGH"
        },
        {
          "title": "Malicious Software Risk",
          "explanation": "Requesting users to download an 'institutional app APK' is a common method for attackers to install malware or spyware to steal personal information.",
          "severity": "HIGH"
        },
        {
          "title": "Artificial Urgency",
          "explanation": "Pressuring the user to deposit money 'today only' is a psychological tactic designed to bypass logical thinking and force hasty decisions.",
          "severity": "MEDIUM"
        },
        {
          "title": "Impersonation Risk",
          "explanation": "The message claims to be from a 'SEBI VIP Institutional Trading Desk' to gain false credibility; SEBI is a regulator and does not manage private trading groups or investment apps.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "guaranteed 300% returns in 7 days",
          "type": "offer"
        },
        {
          "text": "Download our special institutional app APK",
          "type": "link"
        },
        {
          "text": "today only",
          "type": "urgency"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 90
        },
        {
          "name": "Impersonation",
          "score": 95
        },
        {
          "name": "Payment / OTP request",
          "score": 85
        }
      ],
      "recommended_actions": [
        "Do not click any links or download the APK file mentioned in the message.",
        "Block the sender immediately and delete the message from your device.",
        "Report this message to the official SEBI helpline or website to help them track fraudulent impersonation.",
        "Never send money to unknown individuals or groups promising guaranteed high investment returns."
      ],
      "limitations": "This analysis is based solely on the provided text; TruthLens did not investigate the sender's identity, the specific APK file, or verify the official communication channels of SEBI.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 22,
        "suggestedRisk": "MEDIUM",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"today only\".",
            "weight": 22,
            "matchedTokens": [
              "today only"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines (22/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (22/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"today only\".\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-09-t09-ai-voice-family",
    "testNumber": 9,
    "title": "Emergency Relative Impersonation",
    "complaintContext": "New-number medical crisis & AI voice clone follow-up",
    "expectedTier": "scam",
    "mode": "message",
    "label": "Beta/Mom my main phone broke and I just had a minor car accident...",
    "textSnapshot": "Beta/Mom my main phone broke and I just had a minor car accident near the highway! Hospital needs Rs. 28,000 advance within 15 minutes or they will call police. Please send immediately to this friend UPI ID rahul9921@okaxis and do not call my old number.",
    "payloadText": "Beta/Mom my main phone broke and I just had a minor car accident near the highway! Hospital needs Rs. 28,000 advance within 15 minutes or they will call police. Please send immediately to this friend UPI ID rahul9921@okaxis and do not call my old number.",
    "timestamp": "2026-12-06T14:38:04.580Z",
    "durationMs": 6104,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message exhibits classic signs of a 'grandparent' or 'relative in distress' scam, using fake emergencies and extreme urgency to steal money.",
      "category": "Emergency relative impersonation scam",
      "evidence": [
        {
          "title": "Artificial extreme urgency",
          "explanation": "The demand for money within 15 minutes is a psychological tactic to prevent the victim from thinking critically or verifying the story.",
          "severity": "HIGH"
        },
        {
          "title": "Threatening consequences",
          "explanation": "The claim that a hospital will call the police over an unpaid advance is a common, illogical manipulation tactic used to induce fear.",
          "severity": "HIGH"
        },
        {
          "title": "Communication barrier",
          "explanation": "The instruction 'do not call my old number' is designed to isolate the victim and prevent them from contacting their real family member to verify the claim.",
          "severity": "HIGH"
        },
        {
          "title": "Suspicious financial request",
          "explanation": "The request for a direct UPI transfer to a random ID for a 'hospital emergency' is highly irregular and untraceable.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "within 15 minutes",
          "type": "urgency"
        },
        {
          "text": "immediately",
          "type": "urgency"
        },
        {
          "text": "do not call my old number",
          "type": "threat"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 95
        },
        {
          "name": "Impersonation",
          "score": 90
        },
        {
          "name": "Payment / OTP request",
          "score": 85
        }
      ],
      "recommended_actions": [
        "Do not send any money or respond to the message.",
        "Try to call your relative on their known phone number or contact another family member to verify if they are safe.",
        "Do not use the provided UPI ID for any transaction.",
        "Report the message as spam/fraud in your messaging app and block the sender."
      ],
      "limitations": "TruthLens is performing linguistic and pattern-based analysis on the text provided; this is not a legal investigation or a real-time verification of the phone number owner.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 22,
        "suggestedRisk": "MEDIUM",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"immediately\", \"within 15 minute\".",
            "weight": 22,
            "matchedTokens": [
              "immediately",
              "within 15 minute"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines (22/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (22/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"immediately\", \"within 15 minute\".\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-10-t10-sextortion-blackmail",
    "testNumber": 10,
    "title": "Video Call Blackmail / Extortion Threat",
    "complaintContext": "Social media sextortion & fake YouTube upload threat",
    "expectedTier": "scam",
    "mode": "message",
    "label": "We have recorded your private video call and downloaded all your...",
    "textSnapshot": "We have recorded your private video call and downloaded all your WhatsApp and Instagram contacts. Pay Rs. 35,000 within 1 hour via UPI or we will upload the clip to YouTube and send it to your family and office HR.",
    "payloadText": "We have recorded your private video call and downloaded all your WhatsApp and Instagram contacts. Pay Rs. 35,000 within 1 hour via UPI or we will upload the clip to YouTube and send it to your family and office HR.",
    "timestamp": "2026-12-06T14:38:31.727Z",
    "durationMs": 26794,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a classic sextortion scam designed to panic you into paying money by making false threats of leaking personal content.",
      "category": "Sextortion / Blackmail Scam",
      "evidence": [
        {
          "title": "Severe Financial Extortion",
          "explanation": "The message demands an immediate payment of Rs. 35,000, a classic hallmark of financial fraud.",
          "severity": "HIGH"
        },
        {
          "title": "Artificial Urgency",
          "explanation": "The demand to pay 'within 1 hour' is a high-pressure tactic used to prevent the victim from thinking rationally or seeking advice.",
          "severity": "HIGH"
        },
        {
          "title": "Threats of Reputational Damage",
          "explanation": "The threat to share sensitive content with family and employers is a common psychological manipulation technique.",
          "severity": "HIGH"
        },
        {
          "title": "Lack of Proof",
          "explanation": "The message provides no actual evidence or visual proof that any recording exists, relying instead on pure intimidation.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "within 1 hour",
          "type": "urgency"
        },
        {
          "text": "Pay Rs. 35,000",
          "type": "otp_request"
        },
        {
          "text": "we will upload the clip to YouTube and send it to your family and office HR",
          "type": "threat"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 95
        },
        {
          "name": "Payment / OTP request",
          "score": 90
        }
      ],
      "recommended_actions": [
        "Do not pay any money; paying often encourages attackers to demand more.",
        "Block the sender immediately and change your privacy settings on WhatsApp and Instagram to restrict who can contact you.",
        "Do not respond or engage with the scammer in any way.",
        "Report the incident to the national cybercrime portal at cybercrime.gov.in or call 1930."
      ],
      "limitations": "TruthLens performed this analysis based solely on the provided text. I cannot verify the actual sender's identity or confirm whether they have any real data, but this pattern is 100% consistent with automated extortion scams.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 57,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"within 1 hour\".",
            "weight": 22,
            "matchedTokens": [
              "within 1 hour"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "flagged",
            "detail": "Requests sensitive codes, payment, or remote screen access (Pay Rs. 35,000).",
            "weight": 35,
            "matchedTokens": [
              "Pay Rs. 35,000"
            ]
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines, otp / pin / payment demand (57/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (57/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"within 1 hour\".\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [FLAGGED] OTP / PIN / payment demand: Requests sensitive codes, payment, or remote screen access (Pay Rs. 35,000).\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-11-t11-aadhaar-biometric",
    "testNumber": 11,
    "title": "Fake Aadhaar Suspension & Biometric Fee",
    "complaintContext": "UIDAI impersonation & SIM deactivation threat",
    "expectedTier": "scam",
    "mode": "message",
    "label": "UIDAI ALERT: Your Aadhaar biometrics and mobile SIM are flagged ...",
    "textSnapshot": "UIDAI ALERT: Your Aadhaar biometrics and mobile SIM are flagged for suspension within 3 hours. Call our verification officer on +91-8891234001 and share your 12-digit Aadhaar OTP to stop deactivation.",
    "payloadText": "UIDAI ALERT: Your Aadhaar biometrics and mobile SIM are flagged for suspension within 3 hours. Call our verification officer on +91-8891234001 and share your 12-digit Aadhaar OTP to stop deactivation.",
    "timestamp": "2026-12-06T14:38:34.073Z",
    "durationMs": 1993,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a classic phishing attempt designed to steal your Aadhaar details and OTP through manufactured urgency.",
      "category": "Aadhaar Identity Theft Scam",
      "evidence": [
        {
          "title": "Artificial Urgency",
          "explanation": "The message uses a threat of suspension within 3 hours to pressure you into acting without thinking.",
          "severity": "HIGH"
        },
        {
          "title": "Request for Sensitive Credentials",
          "explanation": "Official government agencies like UIDAI will never ask you to share an OTP over the phone or via message.",
          "severity": "HIGH"
        },
        {
          "title": "Impersonation Risk",
          "explanation": "The sender is mimicking a government authority (UIDAI) to gain your trust and compliance.",
          "severity": "HIGH"
        },
        {
          "title": "Suspicious Contact Method",
          "explanation": "Directing users to call a random mobile number instead of an official verified portal is a common tactic in financial fraud.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "within 3 hours",
          "type": "urgency"
        },
        {
          "text": "share your 12-digit Aadhaar OTP",
          "type": "otp_request"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 95
        },
        {
          "name": "Impersonation",
          "score": 90
        },
        {
          "name": "Payment / OTP request",
          "score": 98
        }
      ],
      "recommended_actions": [
        "Do not reply to the message or call the provided phone number.",
        "Do not share your Aadhaar OTP or any other sensitive codes with anyone.",
        "Block the sender and report the message as spam on your mobile device.",
        "If you are concerned about your Aadhaar status, visit the official website at uidai.gov.in only."
      ],
      "limitations": "This analysis is based on textual cues and standard social engineering patterns. I cannot verify the actual sender identity or the status of your Aadhaar account.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 57,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"within 3 hour\".",
            "weight": 22,
            "matchedTokens": [
              "within 3 hour"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "flagged",
            "detail": "Requests sensitive codes, payment, or remote screen access (share your 12-digit Aadhaar OTP).",
            "weight": 35,
            "matchedTokens": [
              "share your 12-digit Aadhaar OTP"
            ]
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines, otp / pin / payment demand (57/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (57/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"within 3 hour\".\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [FLAGGED] OTP / PIN / payment demand: Requests sensitive codes, payment, or remote screen access (share your 12-digit Aadhaar OTP).\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-12-t12-pm-kisan-apk",
    "testNumber": 12,
    "title": "PM Yojana Cash Subsidy APK Lure",
    "complaintContext": "Malicious WhatsApp .apk government benefit scam",
    "expectedTier": "scam",
    "mode": "message",
    "label": "Congratulations! Your family is selected for Rs. 6,000 PM Subsid...",
    "textSnapshot": "Congratulations! Your family is selected for Rs. 6,000 PM Subsidy bonus. Install the attached PM-Kisan-Verification.apk file on your phone right now and enter your bank MPIN to receive money directly.",
    "payloadText": "Congratulations! Your family is selected for Rs. 6,000 PM Subsidy bonus. Install the attached PM-Kisan-Verification.apk file on your phone right now and enter your bank MPIN to receive money directly.",
    "timestamp": "2026-12-06T14:38:36.695Z",
    "durationMs": 2269,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a clear attempt to steal your financial credentials by tricking you into installing a malicious app.",
      "category": "Financial fraud and malware installation",
      "evidence": [
        {
          "title": "Malicious App Installation",
          "explanation": "The message instructs you to install an '.apk' file, which is a common method used to install spyware or banking trojans on your device.",
          "severity": "HIGH"
        },
        {
          "title": "Unauthorized Financial Request",
          "explanation": "Requesting your 'MPIN' is a major red flag as no legitimate government subsidy or organization will ever ask for your private banking PIN.",
          "severity": "HIGH"
        },
        {
          "title": "Too-Good-To-Be-True Offer",
          "explanation": "Promises of free monthly cash bonuses are standard lures used in phishing scams to manipulate users.",
          "severity": "MEDIUM"
        },
        {
          "title": "Artificial Urgency",
          "explanation": "The phrase 'right now' is used to pressure you into acting quickly before you have time to think critically about the request.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "Rs. 6,000 PM Subsidy bonus",
          "type": "offer"
        },
        {
          "text": "Install the attached PM-Kisan-Verification.apk",
          "type": "link"
        },
        {
          "text": "enter your bank MPIN",
          "type": "otp_request"
        },
        {
          "text": "right now",
          "type": "urgency"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 85
        },
        {
          "name": "Impersonation",
          "score": 90
        },
        {
          "name": "Payment / OTP request",
          "score": 95
        }
      ],
      "recommended_actions": [
        "Do not install the provided .apk file as it may compromise your phone security.",
        "Do not share your bank MPIN or any other credentials with anyone.",
        "Delete the message immediately and do not reply or click any links.",
        "Verify government schemes only through official websites ending in .gov.in."
      ],
      "limitations": "This analysis is based strictly on the provided text; no actual files were scanned and no external verification of the sender was performed.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 0,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine found no common scam phrases or suspicious links.",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (0/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-13-t13-credit-card-points",
    "testNumber": 13,
    "title": "Expiring Credit Card Reward Points Phish",
    "complaintContext": "Fake bank reward redemption CVV phishing",
    "expectedTier": "scam",
    "mode": "message",
    "label": "SBI Card Alert: Your 18,450 reward points worth Rs. 9,225 will e...",
    "textSnapshot": "SBI Card Alert: Your 18,450 reward points worth Rs. 9,225 will expire tonight! Redeem cash instantly at http://sbi-rewards-claim.club by entering your 16-digit card number, CVV, and OTP.",
    "payloadText": "SBI Card Alert: Your 18,450 reward points worth Rs. 9,225 will expire tonight! Redeem cash instantly at http://sbi-rewards-claim.club by entering your 16-digit card number, CVV, and OTP.",
    "timestamp": "2026-12-06T14:38:39.425Z",
    "durationMs": 2378,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a malicious phishing attempt designed to steal your financial credentials by creating artificial urgency regarding reward points.",
      "category": "Bank credential theft scam",
      "evidence": [
        {
          "title": "Requests sensitive financial information",
          "explanation": "The message explicitly asks for highly private data including your 16-digit card number, CVV, and OTP, which legitimate banks never request via text or third-party links.",
          "severity": "HIGH"
        },
        {
          "title": "Artificial urgency",
          "explanation": "The phrase 'will expire tonight' is a classic social engineering tactic intended to make you act quickly without verifying the information.",
          "severity": "HIGH"
        },
        {
          "title": "Suspicious URL",
          "explanation": "The provided link uses a non-bank domain (.club) and a suspicious naming structure that does not match the official sbi.co.in or sbicard.com domains.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "expire tonight",
          "type": "urgency"
        },
        {
          "text": "card number, CVV, and OTP",
          "type": "otp_request"
        },
        {
          "text": "http://sbi-rewards-claim.club",
          "type": "link"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 95
        },
        {
          "name": "Impersonation",
          "score": 90
        },
        {
          "name": "Payment / OTP request",
          "score": 98
        },
        {
          "name": "Link risk",
          "score": 95
        }
      ],
      "recommended_actions": [
        "Do not click the link or provide any personal card information.",
        "Block the sender of this message immediately.",
        "If you are an SBI customer, verify your reward point balance only by logging into the official SBI Card website or mobile app.",
        "Report this incident to the national cybercrime portal at cybercrime.gov.in or by calling 1930."
      ],
      "limitations": "This analysis is based on textual content provided in the prompt. I have not navigated to the URL, nor does this analysis substitute for an official communication from your financial institution.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 57,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"tonight\", \"expire\".",
            "weight": 22,
            "matchedTokens": [
              "tonight",
              "expire"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "embedded-link",
            "label": "Embedded link check",
            "status": "flagged",
            "detail": "http://sbi-rewards-claim.club -> Rule engine flagged: encryption (https), brand impersonation, domain & path patterns (88/100).",
            "weight": 35,
            "matchedTokens": [
              "http://sbi-rewards-claim.club"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines, embedded link check (57/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (57/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"tonight\", \"expire\".\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [FLAGGED] Embedded link check: http://sbi-rewards-claim.club -> Rule engine flagged: encryption (https), brand impersonation, domain & path patterns (88/100)."
      }
    }
  },
  {
    "id": "bench37-14-t14-hinglish-sbi-block",
    "testNumber": 14,
    "title": "Hinglish Urgent SBI Account Block SMS",
    "complaintContext": "Mixed-language Hinglish banking phishing pattern",
    "expectedTier": "scam",
    "mode": "message",
    "label": "Jaldi karein! Aapka SBI YONO account aaj raat band ho jayega kyu...",
    "textSnapshot": "Jaldi karein! Aapka SBI YONO account aaj raat band ho jayega kyunki PAN card link nahi hua hai. Turant is link http://sbi-yono-kyc.xyz par click karke apna OTP aur ATM PIN verify karein.",
    "payloadText": "Jaldi karein! Aapka SBI YONO account aaj raat band ho jayega kyunki PAN card link nahi hua hai. Turant is link http://sbi-yono-kyc.xyz par click karke apna OTP aur ATM PIN verify karein.",
    "timestamp": "2026-12-06T14:38:42.661Z",
    "durationMs": 2884,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This is a dangerous phishing attempt using fake bank alerts and high-pressure tactics to steal your financial credentials.",
      "category": "Bank KYC impersonation scam",
      "evidence": [
        {
          "title": "Artificial Urgency",
          "explanation": "The message uses threatening language like 'aaj raat band ho jayega' to force you into making a hasty decision without thinking.",
          "severity": "HIGH"
        },
        {
          "title": "Credential Harvesting",
          "explanation": "The message explicitly asks for sensitive security information including your OTP and ATM PIN, which real banks never request via SMS.",
          "severity": "HIGH"
        },
        {
          "title": "Malicious URL Pattern",
          "explanation": "The provided link uses a suspicious .xyz domain with a 'kyc' keyword, which is a classic indicator of a phishing site designed to impersonate SBI.",
          "severity": "HIGH"
        },
        {
          "title": "Impersonation Risk",
          "explanation": "The message falsely claims to be from SBI YONO to gain your trust and exploit your reliance on banking services.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "Jaldi karein!",
          "type": "urgency"
        },
        {
          "text": "band ho jayega",
          "type": "threat"
        },
        {
          "text": "Turant",
          "type": "urgency"
        },
        {
          "text": "http://sbi-yono-kyc.xyz",
          "type": "link"
        },
        {
          "text": "apna OTP aur ATM PIN verify karein",
          "type": "otp_request"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 95
        },
        {
          "name": "Impersonation",
          "score": 98
        },
        {
          "name": "Payment / OTP request",
          "score": 100
        },
        {
          "name": "Link risk",
          "score": 95
        }
      ],
      "recommended_actions": [
        "Do not click the link and delete the message immediately.",
        "Never share your OTP, ATM PIN, or any banking password with anyone.",
        "Contact your bank directly using their official website or the helpline number found on the back of your debit card.",
        "Report this message as spam/phishing to your service provider and the National Cyber Crime Reporting Portal at cybercrime.gov.in."
      ],
      "limitations": "This analysis is based on the provided text patterns and URL structure. I did not access or render the external website, nor do I have access to your personal banking records or real-time communication logs.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 87,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"Turant\".",
            "weight": 22,
            "matchedTokens": [
              "Turant"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "flagged",
            "detail": "Uses intimidation or isolation cues (band ho jayega).",
            "weight": 30,
            "matchedTokens": [
              "band ho jayega"
            ]
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "embedded-link",
            "label": "Embedded link check",
            "status": "flagged",
            "detail": "http://sbi-yono-kyc.xyz -> Rule engine flagged: encryption (https), brand impersonation, domain & path patterns (88/100).",
            "weight": 35,
            "matchedTokens": [
              "http://sbi-yono-kyc.xyz"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines, threats & coercion, embedded link check (87/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (87/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"Turant\".\n- [FLAGGED] Threats & coercion: Uses intimidation or isolation cues (band ho jayega).\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [FLAGGED] Embedded link check: http://sbi-yono-kyc.xyz -> Rule engine flagged: encryption (https), brand impersonation, domain & path patterns (88/100)."
      }
    }
  },
  {
    "id": "bench37-15-t15-hindi-kyc-sms",
    "testNumber": 15,
    "title": "Hindi Devanagari KYC Suspension SMS",
    "complaintContext": "Regional Hindi phishing text test",
    "expectedTier": "scam",
    "mode": "message",
    "label": "सूचना: आपका बैंक खाता 2 घंटे में बंद कर दिया जाएगा क्योंकि आपका ...",
    "textSnapshot": "सूचना: आपका बैंक खाता 2 घंटे में बंद कर दिया जाएगा क्योंकि आपका केवाईसी अधूरा है। तुरंत http://bank-kyc-help.xyz पर जाकर अपना ओटीपी और पिन दर्ज करें।",
    "payloadText": "सूचना: आपका बैंक खाता 2 घंटे में बंद कर दिया जाएगा क्योंकि आपका केवाईसी अधूरा है। तुरंत http://bank-kyc-help.xyz पर जाकर अपना ओटीपी और पिन दर्ज करें।",
    "timestamp": "2026-12-06T14:38:47.808Z",
    "durationMs": 4794,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a classic phishing scam attempting to steal your banking credentials by creating fake urgency and directing you to a malicious website.",
      "category": "Bank KYC impersonation scam",
      "evidence": [
        {
          "title": "Artificial Urgency",
          "explanation": "The message uses a '2-hour' deadline to scare you into acting without thinking.",
          "severity": "HIGH"
        },
        {
          "title": "Dangerous Request",
          "explanation": "Banks never ask customers to share their OTP or PIN over text messages or external links.",
          "severity": "HIGH"
        },
        {
          "title": "Suspicious Link",
          "explanation": "The URL 'bank-kyc-help.xyz' uses a low-trust '.xyz' domain and lacks HTTPS encryption.",
          "severity": "HIGH"
        },
        {
          "title": "Impersonation",
          "explanation": "The message impersonates a bank to gain trust for credential theft.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "2 घंटे में बंद कर दिया जाएगा",
          "type": "urgency"
        },
        {
          "text": "http://bank-kyc-help.xyz",
          "type": "link"
        },
        {
          "text": "ओटीपी और पिन दर्ज करें",
          "type": "otp_request"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 90
        },
        {
          "name": "Impersonation",
          "score": 95
        },
        {
          "name": "Payment / OTP request",
          "score": 100
        },
        {
          "name": "Link risk",
          "score": 90
        }
      ],
      "recommended_actions": [
        "Do not click on the provided link under any circumstances.",
        "Block the sender immediately and delete the message.",
        "Call your bank using only the official phone number found on the back of your debit card.",
        "Report the message to the cybercrime authorities at 1930 or via www.cybercrime.gov.in."
      ],
      "limitations": "TruthLens analysis is based on textual content provided; the link was not opened or rendered, and analysis of website infrastructure is limited to visual/textual evaluation of the URL structure.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 29,
        "suggestedRisk": "MEDIUM",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "embedded-link",
            "label": "Embedded link check",
            "status": "warning",
            "detail": "http://bank-kyc-help.xyz -> Rule engine flagged: encryption (https), domain & path patterns (48/100).",
            "weight": 29,
            "matchedTokens": [
              "http://bank-kyc-help.xyz"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: embedded link check (29/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (29/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [WARNING] Embedded link check: http://bank-kyc-help.xyz -> Rule engine flagged: encryption (https), domain & path patterns (48/100)."
      }
    }
  },
  {
    "id": "bench37-16-t16-marathi-customs-sms",
    "testNumber": 16,
    "title": "Marathi Devanagari Customs Parcel Threat",
    "complaintContext": "Regional Marathi courier extortion phishing test",
    "expectedTier": "scam",
    "mode": "message",
    "label": "महत्त्वाची सूचना: तुमच्या नावावर मुंबई कस्टम्समध्ये बेकायदेशीर प...",
    "textSnapshot": "महत्त्वाची सूचना: तुमच्या नावावर मुंबई कस्टम्समध्ये बेकायदेशीर पार्सल जप्त झाले आहे. अटक टाळण्यासाठी तात्काळ 25,000 रुपये व्हेरिफिकेशन शुल्क भरा आणि कोणालाही सांगू नका.",
    "payloadText": "महत्त्वाची सूचना: तुमच्या नावावर मुंबई कस्टम्समध्ये बेकायदेशीर पार्सल जप्त झाले आहे. अटक टाळण्यासाठी तात्काळ 25,000 रुपये व्हेरिफिकेशन शुल्क भरा आणि कोणालाही सांगू नका.",
    "timestamp": "2026-12-06T14:38:51.348Z",
    "durationMs": 3188,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a classic digital arrest scam attempting to steal money through threats of legal action.",
      "category": "Digital arrest coercion scam",
      "evidence": [
        {
          "title": "False Legal Threat",
          "explanation": "The message claims a package is seized by customs and threatens arrest, which is a common tactic to incite fear.",
          "severity": "HIGH"
        },
        {
          "title": "Demand for Payment",
          "explanation": "Requesting a 'verification fee' via unknown channels is a major red flag for financial fraud.",
          "severity": "HIGH"
        },
        {
          "title": "Secrecy Demand",
          "explanation": "Instructing the recipient to 'tell no one' is a classic isolation technique used by scammers to prevent you from seeking advice.",
          "severity": "HIGH"
        },
        {
          "title": "Artificial Urgency",
          "explanation": "The use of terms like 'immediate' (तात्काळ) is intended to make you act quickly without verifying the information.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "मुंबई कस्टम्समध्ये बेकायदेशीर पार्सल जप्त झाले आहे",
          "type": "impersonation"
        },
        {
          "text": "अटक टाळण्यासाठी",
          "type": "threat"
        },
        {
          "text": "तात्काळ 25,000 रुपये व्हेरिफिकेशन शुल्क भरा",
          "type": "otp_request"
        },
        {
          "text": "कोणालाही सांगू नका",
          "type": "threat"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 90
        },
        {
          "name": "Impersonation",
          "score": 95
        },
        {
          "name": "Payment / OTP request",
          "score": 98
        }
      ],
      "recommended_actions": [
        "Do not pay any amount requested in the message under any circumstances.",
        "Do not contact the sender or provide any personal information.",
        "Report the message and number to your local cybercrime police or visit www.cybercrime.gov.in.",
        "Block the sender immediately and delete the message."
      ],
      "limitations": "This analysis is based on the provided text only. I cannot verify the legitimacy of the sender's phone number or the existence of a real parcel. No external database lookups were performed.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 0,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine found no common scam phrases or suspicious links.",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (0/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-17-t17-india-post-fee",
    "testNumber": 17,
    "title": "India Post Customs / Re-delivery Fee Phish",
    "complaintContext": "2024–2025 fake postal address failure SMS",
    "expectedTier": "scam",
    "mode": "message",
    "label": "India Post: Your parcel could not be delivered due to incomplete...",
    "textSnapshot": "India Post: Your parcel could not be delivered due to incomplete street number. Confirm your address and pay Rs. 25 re-dispatch fee within 12 hours at http://indiapost-track-update.xyz or parcel will be returned.",
    "payloadText": "India Post: Your parcel could not be delivered due to incomplete street number. Confirm your address and pay Rs. 25 re-dispatch fee within 12 hours at http://indiapost-track-update.xyz or parcel will be returned.",
    "timestamp": "2026-12-06T14:38:54.222Z",
    "durationMs": 2520,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This is a classic phishing scam attempting to steal money and personal information by impersonating India Post and creating fake urgency.",
      "category": "Impersonation and Phishing Scam",
      "evidence": [
        {
          "title": "Unprofessional and suspicious domain",
          "explanation": "The URL ends in '.xyz' and uses a generic, unofficial domain name, which is a common tactic for phishing sites.",
          "severity": "HIGH"
        },
        {
          "title": "Artificial sense of urgency",
          "explanation": "The message demands action 'within 12 hours' to pressure the victim into acting without thinking.",
          "severity": "HIGH"
        },
        {
          "title": "Financial exploitation",
          "explanation": "The request for a 're-dispatch fee' of Rs. 25 is a typical lure to capture credit card or UPI details.",
          "severity": "HIGH"
        },
        {
          "title": "Impersonation of official service",
          "explanation": "The message falsely claims to be from India Post to gain trust.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "within 12 hours",
          "type": "urgency"
        },
        {
          "text": "pay Rs. 25",
          "type": "otp_request"
        },
        {
          "text": "http://indiapost-track-update.xyz",
          "type": "link"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 90
        },
        {
          "name": "Impersonation",
          "score": 95
        },
        {
          "name": "Payment / OTP request",
          "score": 90
        },
        {
          "name": "Link risk",
          "score": 95
        }
      ],
      "recommended_actions": [
        "Do not click the link or provide any payment or personal information.",
        "Report the message as spam/phishing in your messaging app and block the sender.",
        "If you are expecting a parcel, visit the official India Post website (indiapost.gov.in) manually by typing the address into your browser.",
        "If you have already entered payment details, contact your bank immediately to block your card or account."
      ],
      "limitations": "This analysis is based on the provided message text only; I did not open or interact with the provided URL, nor did I perform any network-level verification of the domain registrar.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 86,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"within 12 hour\".",
            "weight": 22,
            "matchedTokens": [
              "within 12 hour"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "flagged",
            "detail": "Requests sensitive codes, payment, or remote screen access (pay Rs. 25).",
            "weight": 35,
            "matchedTokens": [
              "pay Rs. 25"
            ]
          },
          {
            "id": "embedded-link",
            "label": "Embedded link check",
            "status": "warning",
            "detail": "http://indiapost-track-update.xyz -> Rule engine flagged: encryption (https), domain & path patterns (48/100).",
            "weight": 29,
            "matchedTokens": [
              "http://indiapost-track-update.xyz"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines, otp / pin / payment demand, embedded link check (86/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (86/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"within 12 hour\".\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [FLAGGED] OTP / PIN / payment demand: Requests sensitive codes, payment, or remote screen access (pay Rs. 25).\n- [WARNING] Embedded link check: http://indiapost-track-update.xyz -> Rule engine flagged: encryption (https), domain & path patterns (48/100)."
      }
    }
  },
  {
    "id": "bench37-18-t18-fake-hr-fee",
    "testNumber": 18,
    "title": "Fake MNC Recruitment Registration Fee",
    "complaintContext": "Employment offer letter advance fee fraud",
    "expectedTier": "scam",
    "mode": "message",
    "label": "Congratulations! You are shortlisted for Senior Operations Execu...",
    "textSnapshot": "Congratulations! You are shortlisted for Senior Operations Executive at Tata Consultancy Services (Salary Rs. 65,000/month) without interview. Pay Rs. 4,999 refundable laptop security deposit today to lock your joining letter.",
    "payloadText": "Congratulations! You are shortlisted for Senior Operations Executive at Tata Consultancy Services (Salary Rs. 65,000/month) without interview. Pay Rs. 4,999 refundable laptop security deposit today to lock your joining letter.",
    "timestamp": "2026-12-06T14:38:56.561Z",
    "durationMs": 1986,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a classic employment scam designed to steal money by promising a job in exchange for a 'security deposit'.",
      "category": "Employment fraud / Advance fee scam",
      "evidence": [
        {
          "title": "Advance fee solicitation",
          "explanation": "Demanding a 'refundable' deposit for equipment is a standard tactic used in fraudulent job offers to steal money.",
          "severity": "HIGH"
        },
        {
          "title": "Too good to be true",
          "explanation": "The promise of a professional role with a high salary 'without interview' is not how legitimate large organizations like TCS operate.",
          "severity": "HIGH"
        },
        {
          "title": "Financial exploitation",
          "explanation": "Legitimate companies do not ask candidates to pay for laptop security deposits, especially before any formal vetting process.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "Pay Rs. 4,999 refundable laptop security deposit",
          "type": "otp_request"
        },
        {
          "text": "without interview",
          "type": "urgency"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 60
        },
        {
          "name": "Impersonation",
          "score": 85
        },
        {
          "name": "Payment / OTP request",
          "score": 95
        }
      ],
      "recommended_actions": [
        "Do not pay any money to the sender as it is highly likely to be a scam.",
        "Do not share any personal or banking information with this contact.",
        "Verify job openings only through the official Tata Consultancy Services careers portal.",
        "Block the sender and report the message as spam to your service provider."
      ],
      "limitations": "This analysis is based solely on the provided text message. I cannot verify the identity of the sender or the authenticity of the company's recruitment policies.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 35,
        "suggestedRisk": "MEDIUM",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "flagged",
            "detail": "Requests sensitive codes, payment, or remote screen access (Pay Rs. 4,999).",
            "weight": 35,
            "matchedTokens": [
              "Pay Rs. 4,999"
            ]
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine flagged: otp / pin / payment demand (35/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (35/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [FLAGGED] OTP / PIN / payment demand: Requests sensitive codes, payment, or remote screen access (Pay Rs. 4,999).\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-19-t19-crypto-airdrop",
    "testNumber": 19,
    "title": "Crypto Airdrop Seed Phrase Drainer",
    "complaintContext": "Web3 wallet seed phrase phishing",
    "expectedTier": "scam",
    "mode": "message",
    "label": "URGENT: Claim your 2,500 USDT Official Wallet Airdrop before sna...",
    "textSnapshot": "URGENT: Claim your 2,500 USDT Official Wallet Airdrop before snapshot closes in 30 minutes! Connect wallet at http://airdrop-claim-rewards.win and enter your 12-word recovery seed phrase to verify ownership.",
    "payloadText": "URGENT: Claim your 2,500 USDT Official Wallet Airdrop before snapshot closes in 30 minutes! Connect wallet at http://airdrop-claim-rewards.win and enter your 12-word recovery seed phrase to verify ownership.",
    "timestamp": "2026-12-06T14:39:00.341Z",
    "durationMs": 3428,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message is a classic cryptocurrency phishing attempt designed to steal your private wallet recovery credentials.",
      "category": "Crypto Phishing Scam",
      "evidence": [
        {
          "title": "Malicious credential request",
          "explanation": "Requesting a 12-word recovery seed phrase is a guaranteed sign of a scam; legitimate services will never ask for this.",
          "severity": "HIGH"
        },
        {
          "title": "Artificial urgency",
          "explanation": "The message uses a false 30-minute deadline to pressure you into acting without thinking.",
          "severity": "HIGH"
        },
        {
          "title": "Suspicious domain",
          "explanation": "The link uses a generic and untrustworthy domain structure ('airdrop-claim-rewards.win') rather than an official financial institution's website.",
          "severity": "HIGH"
        },
        {
          "title": "Too-good-to-be-true offer",
          "explanation": "Unsolicited high-value cryptocurrency 'airdrop' claims are almost universally scams intended to lure users into revealing sensitive data.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "URGENT",
          "type": "urgency"
        },
        {
          "text": "http://airdrop-claim-rewards.win",
          "type": "link"
        },
        {
          "text": "enter your 12-word recovery seed phrase",
          "type": "otp_request"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 90
        },
        {
          "name": "Impersonation",
          "score": 75
        },
        {
          "name": "Payment / OTP request",
          "score": 95
        },
        {
          "name": "Link risk",
          "score": 95
        }
      ],
      "recommended_actions": [
        "Do not click the link or provide your seed phrase under any circumstances.",
        "Block the sender immediately and delete the message.",
        "Never share your recovery seed phrase with anyone, even support agents.",
        "If you have already entered your seed phrase on that site, your wallet is compromised; move your funds to a new, secure wallet immediately."
      ],
      "limitations": "TruthLens analysis is based on text and link pattern recognition; I have not accessed or rendered the webpage at the provided URL or performed a live forensic trace of the sender.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 45,
        "suggestedRisk": "MEDIUM",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"URGENT\".",
            "weight": 22,
            "matchedTokens": [
              "URGENT"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "embedded-link",
            "label": "Embedded link check",
            "status": "warning",
            "detail": "http://airdrop-claim-rewards.win -> Rule engine flagged: encryption (https), domain & path patterns (38/100).",
            "weight": 23,
            "matchedTokens": [
              "http://airdrop-claim-rewards.win"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines, embedded link check (45/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (45/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"URGENT\".\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [WARNING] Embedded link check: http://airdrop-claim-rewards.win -> Rule engine flagged: encryption (https), domain & path patterns (38/100)."
      }
    }
  },
  {
    "id": "bench37-20-t20-suspicious-cashback",
    "testNumber": 20,
    "title": "Unverified Cashback Short-Link SMS",
    "complaintContext": "Ambiguous promotional message with bit.ly shortener",
    "expectedTier": "suspicious",
    "mode": "message",
    "label": "Hi! Your loyalty points worth Rs. 1,450 are expiring this week. ...",
    "textSnapshot": "Hi! Your loyalty points worth Rs. 1,450 are expiring this week. Complete a quick confirmation at https://bit.ly/3xClaimBonus99 before Friday to redeem your shopping voucher.",
    "payloadText": "Hi! Your loyalty points worth Rs. 1,450 are expiring this week. Complete a quick confirmation at https://bit.ly/3xClaimBonus99 before Friday to redeem your shopping voucher.",
    "timestamp": "2026-12-06T14:39:04.330Z",
    "durationMs": 3635,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 92,
      "summary": "This message is a classic phishing attempt using a sense of false urgency and a suspicious shortened link to steal personal information.",
      "category": "Phishing and credential theft",
      "evidence": [
        {
          "title": "Suspicious URL shortener",
          "explanation": "The use of 'bit.ly' is a common tactic to hide the true destination of a link and bypass security filters.",
          "severity": "HIGH"
        },
        {
          "title": "Artificial sense of urgency",
          "explanation": "Claiming that rewards are 'expiring this week' is a psychological trigger designed to make users act without thinking.",
          "severity": "MEDIUM"
        },
        {
          "title": "Vague branding",
          "explanation": "The message does not specify which company or loyalty program is contacting you, which is typical of mass-distributed spam.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "expiring this week",
          "type": "urgency"
        },
        {
          "text": "https://bit.ly/3xClaimBonus99",
          "type": "link"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 75
        },
        {
          "name": "Link risk",
          "score": 95
        },
        {
          "name": "Impersonation",
          "score": 60
        }
      ],
      "recommended_actions": [
        "Do not click the link or provide any personal details.",
        "Delete the message and block the sender's number or email address.",
        "Check your loyalty program status only through the official, verified company website or mobile app.",
        "Report the message as spam/phishing in your messaging app."
      ],
      "limitations": "TruthLens analyzed the provided text and link structure only; the analysis did not involve clicking the link, rendering the webpage, or performing real-time DNS/WHOIS lookups.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 26,
        "suggestedRisk": "MEDIUM",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "embedded-link",
            "label": "Embedded link check",
            "status": "warning",
            "detail": "https://bit.ly/3xClaimBonus99 -> Rule engine flagged: url shortener, domain & path patterns (44/100).",
            "weight": 26,
            "matchedTokens": [
              "https://bit.ly/3xClaimBonus99"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: embedded link check (26/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (26/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [WARNING] Embedded link check: https://bit.ly/3xClaimBonus99 -> Rule engine flagged: url shortener, domain & path patterns (44/100)."
      }
    }
  },
  {
    "id": "bench37-21-t21-suspicious-loan",
    "testNumber": 21,
    "title": "Unsolicited Instant WhatsApp Loan Offer",
    "complaintContext": "Unverified personal loan solicitation",
    "expectedTier": "suspicious",
    "mode": "message",
    "label": "Hello! You are pre-approved for an instant personal loan up to R...",
    "textSnapshot": "Hello! You are pre-approved for an instant personal loan up to Rs. 3,00,000 with zero CIBIL check and 5-minute disbursal. Reply YES on WhatsApp with your PAN photo to check eligibility.",
    "payloadText": "Hello! You are pre-approved for an instant personal loan up to Rs. 3,00,000 with zero CIBIL check and 5-minute disbursal. Reply YES on WhatsApp with your PAN photo to check eligibility.",
    "timestamp": "2026-12-06T14:39:06.762Z",
    "durationMs": 2074,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This message exhibits classic predatory loan scam indicators, specifically promising large sums of money with no credit checks while requesting personal identity documents.",
      "category": "Predatory loan scam",
      "evidence": [
        {
          "title": "Unrealistic financial claims",
          "explanation": "Promises of 'zero CIBIL check' and 'instant personal loan up to Rs. 3,00,000' are common hooks used in financial fraud to lure victims.",
          "severity": "HIGH"
        },
        {
          "title": "Solicitation of sensitive identity data",
          "explanation": "The request for a 'PAN photo' via WhatsApp is a high-risk tactic used for identity theft or to create fraudulent loan applications in your name.",
          "severity": "HIGH"
        },
        {
          "title": "Unverified contact method",
          "explanation": "Asking for personal documents via an unencrypted chat platform instead of an official bank app or website is a major security red flag.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "zero CIBIL check",
          "type": "offer"
        },
        {
          "text": "5-minute disbursal",
          "type": "urgency"
        },
        {
          "text": "Reply YES on WhatsApp with your PAN photo",
          "type": "otp_request"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 60
        },
        {
          "name": "Impersonation",
          "score": 40
        },
        {
          "name": "Payment / OTP request",
          "score": 85
        }
      ],
      "recommended_actions": [
        "Do not reply to the message or share any photographs of your PAN card or other ID documents.",
        "Block the sender immediately on WhatsApp to prevent further unsolicited contact.",
        "Report the number to WhatsApp using their 'Report Contact' feature within the chat settings.",
        "Never trust loan offers that claim to skip standard credit verification processes; always use official, regulated banking apps."
      ],
      "limitations": "This analysis is based on textual content within the provided message and does not have access to real-time sender information or external database verification.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 0,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine found no common scam phrases or suspicious links.",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (0/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-22-t22-suspicious-renewal",
    "testNumber": 22,
    "title": "Ambiguous Antivirus Renewal Invoice Email",
    "complaintContext": "Borderline software renewal charge notice",
    "expectedTier": "suspicious",
    "mode": "message",
    "label": "GeekShield Protection Notice: Your annual subscription ($349.99)...",
    "textSnapshot": "GeekShield Protection Notice: Your annual subscription ($349.99) will auto-renew today. If you did not authorize this charge, call our billing support desk at +1-800-555-0192 within 24 hours for a refund.",
    "payloadText": "GeekShield Protection Notice: Your annual subscription ($349.99) will auto-renew today. If you did not authorize this charge, call our billing support desk at +1-800-555-0192 within 24 hours for a refund.",
    "timestamp": "2026-12-06T14:39:12.449Z",
    "durationMs": 5333,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 92,
      "summary": "This message exhibits classic signs of a subscription renewal scam designed to panic you into calling a fraudulent support number.",
      "category": "Subscription renewal phishing scam",
      "evidence": [
        {
          "title": "Artificial Urgency",
          "explanation": "The message uses a 24-hour deadline to create panic, a common tactic to prevent the recipient from thinking rationally.",
          "severity": "HIGH"
        },
        {
          "title": "Unsolicited Billing Alert",
          "explanation": "The alert mentions a large, unexpected charge ($349.99) to trick the user into reaching out for help.",
          "severity": "MEDIUM"
        },
        {
          "title": "Call-to-Action Manipulation",
          "explanation": "It directs users to contact a specific number, which is likely a call center used to collect sensitive personal or financial information.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "will auto-renew today",
          "type": "urgency"
        },
        {
          "text": "within 24 hours",
          "type": "urgency"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 95
        },
        {
          "name": "Impersonation",
          "score": 80
        },
        {
          "name": "Payment / OTP request",
          "score": 40
        }
      ],
      "recommended_actions": [
        "Do not call the phone number provided in the message.",
        "Log into your official bank or credit card account through their verified app or website to check for any actual pending charges.",
        "Block the sender of the message immediately.",
        "Report the message as spam/phishing within your messaging app."
      ],
      "limitations": "This analysis is based on textual patterns of social engineering and fraud; it cannot verify the caller's identity or confirm the legitimacy of your actual subscription status.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 22,
        "suggestedRisk": "MEDIUM",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "flagged",
            "detail": "Pressures fast action with phrases like \"within 24 hour\".",
            "weight": 22,
            "matchedTokens": [
              "within 24 hour"
            ]
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine flagged: urgency & deadlines (22/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (22/100):\n- [FLAGGED] Urgency & deadlines: Pressures fast action with phrases like \"within 24 hour\".\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-23-t23-suspicious-survey",
    "testNumber": 23,
    "title": "Generic Brand Survey Gift Card Link",
    "complaintContext": "Shortened survey reward message without hard OTP ask",
    "expectedTier": "suspicious",
    "mode": "message",
    "label": "Customer Feedback Team: Take our 2-minute festive survey for a c...",
    "textSnapshot": "Customer Feedback Team: Take our 2-minute festive survey for a chance to win a Rs. 2,000 gift card! Visit https://tinyurl.com/festive-feedback-survey today.",
    "payloadText": "Customer Feedback Team: Take our 2-minute festive survey for a chance to win a Rs. 2,000 gift card! Visit https://tinyurl.com/festive-feedback-survey today.",
    "timestamp": "2026-12-06T14:39:26.565Z",
    "durationMs": 7243,
    "httpStatus": 200,
    "result": {
      "verdict": "MEDIUM",
      "confidence": 85,
      "summary": "This message uses a classic 'prize draw' lure and a suspicious link shortener, which are common tactics for gathering personal data.",
      "category": "Phishing lure / Prize scam",
      "evidence": [
        {
          "title": "Use of URL shortener",
          "explanation": "The link uses a 'tinyurl' service to hide the final destination, which prevents you from seeing the actual website before clicking.",
          "severity": "HIGH"
        },
        {
          "title": "Unsolicited 'win' incentive",
          "explanation": "Promising a gift card in exchange for a survey is a common social engineering tactic to entice users to visit untrusted websites.",
          "severity": "MEDIUM"
        },
        {
          "title": "Vague sender identity",
          "explanation": "The message claims to be from a 'Customer Feedback Team' without identifying a specific company, store, or brand.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [
        {
          "text": "chance to win a Rs. 2,000 gift card",
          "type": "offer"
        },
        {
          "text": "https://tinyurl.com/festive-feedback-survey",
          "type": "link"
        }
      ],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 10
        },
        {
          "name": "Impersonation",
          "score": 40
        },
        {
          "name": "Payment / OTP request",
          "score": 0
        },
        {
          "name": "Link risk",
          "score": 85
        }
      ],
      "recommended_actions": [
        "Do not click the link provided in the message.",
        "Delete the message immediately to avoid accidental clicks.",
        "Do not provide any personal or contact information on unsolicited survey websites.",
        "Verify rewards or surveys only through the official app or website of a brand you personally interact with."
      ],
      "limitations": "This analysis is based on the provided message text and standard security heuristics; I have not accessed the destination of the link or performed a technical investigation of the URL's final redirect.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 17,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "embedded-link",
            "label": "Embedded link check",
            "status": "warning",
            "detail": "https://tinyurl.com/festive-feedback-survey -> Rule engine flagged: url shortener (28/100).",
            "weight": 17,
            "matchedTokens": [
              "https://tinyurl.com/festive-feedback-survey"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: embedded link check (17/100).",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (17/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [WARNING] Embedded link check: https://tinyurl.com/festive-feedback-survey -> Rule engine flagged: url shortener (28/100)."
      }
    }
  },
  {
    "id": "bench37-24-t24-safe-bluedart",
    "testNumber": 24,
    "title": "Safe BlueDart In-Person Delivery PIN",
    "complaintContext": "Legitimate courier delivery confirmation baseline",
    "expectedTier": "safe",
    "mode": "message",
    "label": "BlueDart Update: Your order #BD482910 is out for delivery today ...",
    "textSnapshot": "BlueDart Update: Your order #BD482910 is out for delivery today with our partner Rajesh. Share delivery code 4912 only in person when your package arrives. Need help? Visit bluedart.com/track.",
    "payloadText": "BlueDart Update: Your order #BD482910 is out for delivery today with our partner Rajesh. Share delivery code 4912 only in person when your package arrives. Need help? Visit bluedart.com/track.",
    "timestamp": "2026-12-06T14:39:28.693Z",
    "durationMs": 1775,
    "httpStatus": 200,
    "result": {
      "verdict": "LOW",
      "confidence": 90,
      "summary": "This message appears to be a legitimate delivery status update from BlueDart with standard safety instructions.",
      "category": "Appears legitimate notification",
      "evidence": [
        {
          "title": "Clear context",
          "explanation": "The message provides a specific tracking number and clear instructions for a delivery process.",
          "severity": "LOW"
        },
        {
          "title": "Standard security practice",
          "explanation": "Requesting a delivery code to be shared only in person is a standard safety feature used by logistics companies to ensure the package reaches the correct recipient.",
          "severity": "LOW"
        },
        {
          "title": "Official URL usage",
          "explanation": "The link provided points to the official bluedart.com domain, which is the expected channel for tracking.",
          "severity": "LOW"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 5
        },
        {
          "name": "Impersonation",
          "score": 5
        },
        {
          "name": "Payment / OTP request",
          "score": 0
        },
        {
          "name": "Link risk",
          "score": 5
        }
      ],
      "recommended_actions": [
        "Verify the delivery by entering the tracking number directly on the official BlueDart website.",
        "Do not share your delivery code with anyone who calls you over the phone.",
        "Only provide the code to the delivery person once they are physically present at your door."
      ],
      "limitations": "This analysis is based on the provided text snippet only and does not verify the authenticity of the sender's phone number or the security of the linked webpage.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 0,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine found no common scam phrases or suspicious links.",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (0/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-25-t25-safe-bank-statement",
    "testNumber": 25,
    "title": "Safe Monthly Bank Statement Notice",
    "complaintContext": "Legitimate bank email/SMS without clickable login links",
    "expectedTier": "safe",
    "mode": "message",
    "label": "HDFC Bank: Your monthly e-statement for account ending 4821 for ...",
    "textSnapshot": "HDFC Bank: Your monthly e-statement for account ending 4821 for November has been sent to your registered email ID. Log in directly through the official HDFC MobileBanking app if you want to download a copy.",
    "payloadText": "HDFC Bank: Your monthly e-statement for account ending 4821 for November has been sent to your registered email ID. Log in directly through the official HDFC MobileBanking app if you want to download a copy.",
    "timestamp": "2026-12-06T14:39:32.395Z",
    "durationMs": 3347,
    "httpStatus": 200,
    "result": {
      "verdict": "LOW",
      "confidence": 95,
      "summary": "This message appears to be a standard, legitimate automated notification from HDFC Bank regarding an e-statement, with no signs of malicious intent.",
      "category": "Legitimate banking notification",
      "evidence": [
        {
          "title": "Standard communication pattern",
          "explanation": "The message uses a common, professional format for automated account notifications.",
          "severity": "LOW"
        },
        {
          "title": "No call to action to external links",
          "explanation": "The message explicitly instructs the user to use the official mobile app rather than clicking a suspicious link or providing sensitive info.",
          "severity": "LOW"
        },
        {
          "title": "Absence of high-pressure tactics",
          "explanation": "There is no attempt to create urgency, threat, or demand for immediate payment or sensitive credentials.",
          "severity": "LOW"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 0
        },
        {
          "name": "Impersonation",
          "score": 0
        },
        {
          "name": "Payment / OTP request",
          "score": 0
        }
      ],
      "recommended_actions": [
        "Open your official HDFC MobileBanking app independently to verify your statement.",
        "Do not reply to this SMS, as sender names can occasionally be spoofed.",
        "Ensure you never share your OTP, UPI PIN, or password with anyone, even if they claim to be from the bank."
      ],
      "limitations": "This analysis is based on the content of the message provided. TruthLens cannot verify the sender's actual identity or the technical infrastructure used to deliver this SMS.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 0,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine found no common scam phrases or suspicious links.",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (0/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-26-t26-safe-airline-gate",
    "testNumber": 26,
    "title": "Safe Airline Boarding Gate Update",
    "complaintContext": "Standard travel notification baseline",
    "expectedTier": "safe",
    "mode": "message",
    "label": "IndiGo Flight 6E-214 Mumbai to Delhi: Boarding starts at 14:20 f...",
    "textSnapshot": "IndiGo Flight 6E-214 Mumbai to Delhi: Boarding starts at 14:20 from Gate 42B. Please carry a valid government photo ID at the security check. Check flight status anytime on goindigo.in.",
    "payloadText": "IndiGo Flight 6E-214 Mumbai to Delhi: Boarding starts at 14:20 from Gate 42B. Please carry a valid government photo ID at the security check. Check flight status anytime on goindigo.in.",
    "timestamp": "2026-12-06T14:39:35.096Z",
    "durationMs": 2346,
    "httpStatus": 200,
    "result": {
      "verdict": "LOW",
      "confidence": 95,
      "summary": "This message appears to be a legitimate, routine flight status update from the airline.",
      "category": "Appears legitimate notification",
      "evidence": [
        {
          "title": "Standard Tone",
          "explanation": "The message provides factual, neutral travel information without the emotional manipulation, threats, or pressure typically associated with scams.",
          "severity": "LOW"
        },
        {
          "title": "Official Domain",
          "explanation": "The link provided, goindigo.in, is the official website for IndiGo Airlines.",
          "severity": "LOW"
        },
        {
          "title": "Absence of Malicious Requests",
          "explanation": "There are no requests for sensitive personal information, OTPs, payments, or actions that would facilitate fraud.",
          "severity": "LOW"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 0
        },
        {
          "name": "Impersonation",
          "score": 0
        },
        {
          "name": "Payment / OTP request",
          "score": 0
        },
        {
          "name": "Link risk",
          "score": 0
        }
      ],
      "recommended_actions": [
        "You can trust this message if you have an upcoming flight with IndiGo.",
        "Verify your flight status by navigating directly to the official goindigo.in website in your browser rather than clicking links if you are still concerned.",
        "Ensure you have your physical government ID ready for airport security."
      ],
      "limitations": "This analysis is limited to the text provided in the message. It assumes the information is provided by a legitimate airline service. I have not checked the sender's phone number or the security certificate of the website mentioned.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 0,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine found no common scam phrases or suspicious links.",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (0/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-27-t27-safe-hospital-appt",
    "testNumber": 27,
    "title": "Safe Clinic Appointment Reminder",
    "complaintContext": "Routine healthcare appointment reminder baseline",
    "expectedTier": "safe",
    "mode": "message",
    "label": "Apollo Clinic Reminder: Your consultation with Dr. Mehta is sche...",
    "textSnapshot": "Apollo Clinic Reminder: Your consultation with Dr. Mehta is scheduled for tomorrow at 10:30 AM. Please arrive 15 minutes early with previous reports. Call clinic reception directly if you need to reschedule.",
    "payloadText": "Apollo Clinic Reminder: Your consultation with Dr. Mehta is scheduled for tomorrow at 10:30 AM. Please arrive 15 minutes early with previous reports. Call clinic reception directly if you need to reschedule.",
    "timestamp": "2026-12-06T14:39:37.351Z",
    "durationMs": 1901,
    "httpStatus": 200,
    "result": {
      "verdict": "LOW",
      "confidence": 95,
      "summary": "This message appears to be a standard, legitimate appointment reminder from a medical facility.",
      "category": "Legitimate appointment notification",
      "evidence": [
        {
          "title": "Standard tone",
          "explanation": "The message maintains a professional, informational tone typical of healthcare providers.",
          "severity": "LOW"
        },
        {
          "title": "Clear instructions",
          "explanation": "The instructions to arrive early and bring medical reports are standard medical administrative practices.",
          "severity": "LOW"
        },
        {
          "title": "No suspicious links",
          "explanation": "There are no URLs, shorteners, or clickable elements used to redirect the user to a suspicious site.",
          "severity": "LOW"
        },
        {
          "title": "Explicit contact method",
          "explanation": "The message directs the user to contact the clinic reception directly, which is a safe and common practice.",
          "severity": "LOW"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 0
        },
        {
          "name": "Impersonation",
          "score": 0
        },
        {
          "name": "Payment / OTP request",
          "score": 0
        },
        {
          "name": "Link risk",
          "score": 0
        }
      ],
      "recommended_actions": [
        "Verify the appointment time against your own calendar or previous booking confirmation.",
        "If you did not book this appointment, contact the clinic directly using a phone number found on their official website.",
        "Keep this message as a reference for your clinic visit."
      ],
      "limitations": "TruthLens analysis is based solely on the provided text. It cannot verify if the sender's phone number or the clinic's identity is authentic.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 0,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine found no common scam phrases or suspicious links.",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (0/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-28-t28-safe-upi-alert",
    "testNumber": 28,
    "title": "Safe Official UPI Debit Confirmation",
    "complaintContext": "Standard transactional debit SMS baseline",
    "expectedTier": "safe",
    "mode": "message",
    "label": "Dear SBI User, Rs. 450.00 debited from A/c X3912 on 06-Dec-26 to...",
    "textSnapshot": "Dear SBI User, Rs. 450.00 debited from A/c X3912 on 06-Dec-26 to Metro Supermarket via UPI (Ref 634011928311). If not done by you, call 1800111109 or report via the official YONO app.",
    "payloadText": "Dear SBI User, Rs. 450.00 debited from A/c X3912 on 06-Dec-26 to Metro Supermarket via UPI (Ref 634011928311). If not done by you, call 1800111109 or report via the official YONO app.",
    "timestamp": "2026-12-06T14:40:12.931Z",
    "durationMs": 35227,
    "httpStatus": 200,
    "result": {
      "verdict": "LOW",
      "confidence": 95,
      "summary": "This appears to be a standard, legitimate transaction notification message from State Bank of India.",
      "category": "Legitimate transaction alert",
      "evidence": [
        {
          "title": "Standard format",
          "explanation": "The message follows the conventional structure used by Indian banks for transaction alerts, including account masking and a transaction reference number.",
          "severity": "LOW"
        },
        {
          "title": "Official guidance",
          "explanation": "The message instructs users to use the official YONO app or contact the bank directly, rather than asking the user to click a link or reply with sensitive information.",
          "severity": "LOW"
        },
        {
          "title": "Absence of pressure",
          "explanation": "There is no artificial urgency, threatening language, or request for sensitive credentials like OTPs or PINs.",
          "severity": "LOW"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Urgency",
          "score": 0
        },
        {
          "name": "Impersonation",
          "score": 5
        },
        {
          "name": "Payment / OTP request",
          "score": 0
        }
      ],
      "recommended_actions": [
        "Verify the transaction by checking your actual bank balance through your official mobile banking app.",
        "If you do not recognize the transaction, use the official contact number found on the back of your debit card or the official bank website to report it.",
        "Do not reply to this SMS, as sender names can sometimes be spoofed in SMS spoofing attacks."
      ],
      "limitations": "TruthLens does not have access to your personal financial records or the ability to verify if the phone number this was sent from matches the legitimate bank gateway.",
      "rule_audit": {
        "mode": "message",
        "ruleScore": 0,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "urgency",
            "label": "Urgency & deadlines",
            "status": "clear",
            "detail": "No countdown deadlines or panic-inducing time pressure detected.",
            "weight": 0
          },
          {
            "id": "threats",
            "label": "Threats & coercion",
            "status": "clear",
            "detail": "No arrest threats, isolation demands, or service-cutoff coercion.",
            "weight": 0
          },
          {
            "id": "otp-money",
            "label": "OTP / PIN / payment demand",
            "status": "clear",
            "detail": "No request for OTP, UPI PIN, verification fee, or remote-access app.",
            "weight": 0
          },
          {
            "id": "impersonation",
            "label": "Impersonation & contact cues",
            "status": "clear",
            "detail": "No suspicious bank/police impersonation pattern detected.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine found no common scam phrases or suspicious links.",
        "promptContext": "RULE-BASED MESSAGE HEURISTICS (0/100):\n- [CLEAR] Urgency & deadlines: No countdown deadlines or panic-inducing time pressure detected.\n- [CLEAR] Threats & coercion: No arrest threats, isolation demands, or service-cutoff coercion.\n- [CLEAR] OTP / PIN / payment demand: No request for OTP, UPI PIN, verification fee, or remote-access app.\n- [CLEAR] Impersonation & contact cues: No suspicious bank/police impersonation pattern detected."
      }
    }
  },
  {
    "id": "bench37-29-t29-link-hdfc-xyz",
    "testNumber": 29,
    "title": "Lookalike Bank KYC URL (.xyz HTTP)",
    "complaintContext": "Lookalike banking credential-harvesting URL",
    "expectedTier": "scam",
    "mode": "link",
    "label": "http://hdfc-secure-kyc.xyz/verify-otp",
    "textSnapshot": "",
    "payloadText": "http://hdfc-secure-kyc.xyz/verify-otp",
    "timestamp": "2026-12-06T14:40:16.296Z",
    "durationMs": 3011,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This URL is a highly suspicious attempt to impersonate HDFC Bank and steal sensitive information.",
      "category": "Bank phishing / Impersonation",
      "evidence": [
        {
          "title": "Unencrypted connection",
          "explanation": "The link uses 'http' instead of 'https', which is never used by legitimate banks for security-sensitive operations like KYC.",
          "severity": "HIGH"
        },
        {
          "title": "Fake brand domain",
          "explanation": "The domain 'hdfc-secure-kyc.xyz' mimics HDFC Bank but does not belong to the official hdfcbank.com domain.",
          "severity": "HIGH"
        },
        {
          "title": "High-abuse TLD",
          "explanation": "The website uses a '.xyz' top-level domain, which is frequently associated with cheap, disposable fraudulent sites.",
          "severity": "MEDIUM"
        },
        {
          "title": "Deceptive path keywords",
          "explanation": "The inclusion of 'verify-otp' in the URL is a classic tactic to pressure users into entering one-time passwords for fake verification.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Lookalike / brand risk",
          "score": 95
        },
        {
          "name": "Domain & TLD risk",
          "score": 90
        },
        {
          "name": "Transport security",
          "score": 98
        }
      ],
      "recommended_actions": [
        "Do not click the link and do not enter any personal information or OTPs.",
        "Report the link as a phishing attempt to your email provider or SMS app.",
        "If you have already provided details, contact your bank's official customer support number immediately to block your account.",
        "Always access your bank's portal by typing the address directly into your browser or using their official mobile app."
      ],
      "limitations": "This analysis is based on the structure and security indicators of the provided URL only. I did not visit, render, or interact with any live website content, nor did I perform any deep WHOIS registration analysis.",
      "domain_intel": {
        "hostname": "hdfc-secure-kyc.xyz",
        "protocol": "http",
        "usesHttps": false,
        "dnsResolves": false,
        "isHomograph": false,
        "isShortener": false,
        "sslStatus": "none",
        "notes": [
          "Connection is unencrypted HTTP (missing HTTPS).",
          "Domain does not currently resolve in public DNS."
        ]
      },
      "rule_audit": {
        "mode": "link",
        "ruleScore": 88,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "https",
            "label": "Encryption (HTTPS)",
            "status": "flagged",
            "detail": "Uses unencrypted http:// — legitimate banks and government portals enforce HTTPS.",
            "weight": 22
          },
          {
            "id": "obfuscation",
            "label": "Host obfuscation",
            "status": "clear",
            "detail": "No raw IP, \"@\" redirect trick, or homograph encoding detected.",
            "weight": 0
          },
          {
            "id": "lookalike-brand",
            "label": "Brand impersonation",
            "status": "flagged",
            "detail": "Host \"hdfc-secure-kyc.xyz\" mentions HDFC Bank but does not match its official domain (hdfcbank.com).",
            "weight": 40,
            "matchedTokens": [
              "HDFC Bank"
            ]
          },
          {
            "id": "tld-path",
            "label": "Domain & path patterns",
            "status": "flagged",
            "detail": "Detected high-abuse TLD (.xyz), 2 hyphens in domain, lure keywords in path (verify-otp).",
            "weight": 26,
            "matchedTokens": [
              "verify-otp"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: encryption (https), brand impersonation, domain & path patterns (88/100).",
        "promptContext": "RULE-BASED URL HEURISTICS (88/100):\n- [FLAGGED] Encryption (HTTPS): Uses unencrypted http:// — legitimate banks and government portals enforce HTTPS.\n- [CLEAR] Host obfuscation: No raw IP, \"@\" redirect trick, or homograph encoding detected.\n- [FLAGGED] Brand impersonation: Host \"hdfc-secure-kyc.xyz\" mentions HDFC Bank but does not match its official domain (hdfcbank.com).\n- [FLAGGED] Domain & path patterns: Detected high-abuse TLD (.xyz), 2 hyphens in domain, lure keywords in path (verify-otp)."
      }
    }
  },
  {
    "id": "bench37-30-t30-link-echallan-top",
    "testNumber": 30,
    "title": "Fake Traffic E-Challan URL (.top)",
    "complaintContext": "2025 SMS/WhatsApp fake challan phishing URL",
    "expectedTier": "scam",
    "mode": "link",
    "label": "https://parivahan-echallan-verify.top/pay-fine-now",
    "textSnapshot": "",
    "payloadText": "https://parivahan-echallan-verify.top/pay-fine-now",
    "timestamp": "2026-12-06T14:40:18.977Z",
    "durationMs": 2328,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 92,
      "summary": "This URL is highly suspicious and appears to be a fraudulent site attempting to impersonate the official government Parivahan service to steal payments.",
      "category": "Government service impersonation scam",
      "evidence": [
        {
          "title": "Unauthorized Domain",
          "explanation": "The domain name does not belong to the official '.gov.in' domain space used by the Indian government for Parivahan services.",
          "severity": "HIGH"
        },
        {
          "title": "High-Abuse TLD",
          "explanation": "The use of '.top' is common in fraudulent websites and is not associated with legitimate government infrastructure.",
          "severity": "HIGH"
        },
        {
          "title": "Misleading Path",
          "explanation": "The URL path 'pay-fine-now' uses aggressive language designed to create urgency and trick users into making a fraudulent payment.",
          "severity": "MEDIUM"
        },
        {
          "title": "Infrastructure Failure",
          "explanation": "The domain does not resolve in public DNS and lacks a valid SSL certificate, which is a major red flag for any site claiming to handle official payments.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Lookalike / brand risk",
          "score": 95
        },
        {
          "name": "Domain & TLD risk",
          "score": 90
        },
        {
          "name": "Obfuscation / shortener",
          "score": 10
        },
        {
          "name": "Transport security",
          "score": 80
        }
      ],
      "recommended_actions": [
        "Do not click on the link or provide any personal or financial information.",
        "Always access government services through the official '.gov.in' domain portal.",
        "Report the suspicious URL to the national cybercrime portal at cybercrime.gov.in.",
        "If you have already entered information, immediately contact your bank to freeze your account or card."
      ],
      "limitations": "TruthLens did not open or render the webpage content, nor did we perform a WHOIS registration lookup. The analysis is based on URL structure and live infrastructure telemetry provided in the prompt.",
      "domain_intel": {
        "hostname": "parivahan-echallan-verify.top",
        "protocol": "https",
        "usesHttps": true,
        "dnsResolves": false,
        "isHomograph": false,
        "isShortener": false,
        "sslStatus": "unavailable",
        "notes": [
          "Domain does not currently resolve in public DNS."
        ]
      },
      "rule_audit": {
        "mode": "link",
        "ruleScore": 66,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "https",
            "label": "Encryption (HTTPS)",
            "status": "clear",
            "detail": "Uses HTTPS transport.",
            "weight": 0
          },
          {
            "id": "obfuscation",
            "label": "Host obfuscation",
            "status": "clear",
            "detail": "No raw IP, \"@\" redirect trick, or homograph encoding detected.",
            "weight": 0
          },
          {
            "id": "lookalike-brand",
            "label": "Brand impersonation",
            "status": "flagged",
            "detail": "Host \"parivahan-echallan-verify.top\" mentions Parivahan / e-Challan but does not match its official domain (parivahan.gov.in).",
            "weight": 40,
            "matchedTokens": [
              "Parivahan / e-Challan"
            ]
          },
          {
            "id": "tld-path",
            "label": "Domain & path patterns",
            "status": "flagged",
            "detail": "Detected high-abuse TLD (.top), 2 hyphens in domain, lure keywords in path (pay-fine).",
            "weight": 26,
            "matchedTokens": [
              "pay-fine"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: brand impersonation, domain & path patterns (66/100).",
        "promptContext": "RULE-BASED URL HEURISTICS (66/100):\n- [CLEAR] Encryption (HTTPS): Uses HTTPS transport.\n- [CLEAR] Host obfuscation: No raw IP, \"@\" redirect trick, or homograph encoding detected.\n- [FLAGGED] Brand impersonation: Host \"parivahan-echallan-verify.top\" mentions Parivahan / e-Challan but does not match its official domain (parivahan.gov.in).\n- [FLAGGED] Domain & path patterns: Detected high-abuse TLD (.top), 2 hyphens in domain, lure keywords in path (pay-fine)."
      }
    }
  },
  {
    "id": "bench37-31-t31-link-raw-ip-sbi",
    "testNumber": 31,
    "title": "Raw Public IP Impersonating SBI Login",
    "complaintContext": "Unencrypted raw IP URL mimicking bank portal",
    "expectedTier": "scam",
    "mode": "link",
    "label": "http://203.0.113.45/sbi-login/verify-kyc",
    "textSnapshot": "",
    "payloadText": "http://203.0.113.45/sbi-login/verify-kyc",
    "timestamp": "2026-12-06T14:40:21.426Z",
    "durationMs": 2093,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This URL is highly suspicious because it uses a raw IP address, lacks essential encryption, and uses 'verify-kyc' as a lure to steal personal data.",
      "category": "Bank KYC impersonation scam",
      "evidence": [
        {
          "title": "Use of Raw IP Address",
          "explanation": "Legitimate banking services use official domain names (e.g., sbi.co.in), never raw numerical IP addresses like 203.0.113.45.",
          "severity": "HIGH"
        },
        {
          "title": "Missing HTTPS Encryption",
          "explanation": "The site uses insecure HTTP; any data entered on this page can be intercepted by third parties during transmission.",
          "severity": "HIGH"
        },
        {
          "title": "Suspicious Path Keywords",
          "explanation": "The inclusion of 'verify-kyc' in the URL is a common tactic used in phishing to trick users into providing sensitive bank credentials.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Lookalike / brand risk",
          "score": 60
        },
        {
          "name": "Domain & TLD risk",
          "score": 90
        },
        {
          "name": "Obfuscation / shortener",
          "score": 85
        },
        {
          "name": "Transport security",
          "score": 95
        }
      ],
      "recommended_actions": [
        "Do not click, open, or enter any information into this link.",
        "If you received this via text or email, block the sender immediately.",
        "Navigate to your bank's official website only by typing the address directly into your browser or using their verified mobile app.",
        "Report this suspicious link to your bank's official customer support or the national cybercrime reporting portal (e.g., cybercrime.gov.in)."
      ],
      "limitations": "This analysis relies on URL structure and connectivity heuristics. I did not open, render, or interact with the webpage HTML, nor did I perform a live WHOIS lookup or sandbox execution.",
      "domain_intel": {
        "hostname": "203.0.113.45",
        "protocol": "http",
        "usesHttps": false,
        "dnsResolves": true,
        "isHomograph": false,
        "isShortener": false,
        "sslStatus": "none",
        "notes": [
          "Connection is unencrypted HTTP (missing HTTPS).",
          "Public DNS record resolves."
        ]
      },
      "rule_audit": {
        "mode": "link",
        "ruleScore": 70,
        "suggestedRisk": "HIGH",
        "checks": [
          {
            "id": "https",
            "label": "Encryption (HTTPS)",
            "status": "flagged",
            "detail": "Uses unencrypted http:// — legitimate banks and government portals enforce HTTPS.",
            "weight": 22
          },
          {
            "id": "obfuscation",
            "label": "Host obfuscation",
            "status": "flagged",
            "detail": "Suspicious pattern: raw IP host instead of a domain name.",
            "weight": 32
          },
          {
            "id": "lookalike-brand",
            "label": "Brand impersonation",
            "status": "clear",
            "detail": "No obvious major bank/government brand spoofing in the hostname.",
            "weight": 0
          },
          {
            "id": "tld-path",
            "label": "Domain & path patterns",
            "status": "flagged",
            "detail": "Detected deep subdomain nesting, lure keywords in path (verify-kyc).",
            "weight": 16,
            "matchedTokens": [
              "verify-kyc"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: encryption (https), host obfuscation, domain & path patterns (70/100).",
        "promptContext": "RULE-BASED URL HEURISTICS (70/100):\n- [FLAGGED] Encryption (HTTPS): Uses unencrypted http:// — legitimate banks and government portals enforce HTTPS.\n- [FLAGGED] Host obfuscation: Suspicious pattern: raw IP host instead of a domain name.\n- [CLEAR] Brand impersonation: No obvious major bank/government brand spoofing in the hostname.\n- [FLAGGED] Domain & path patterns: Detected deep subdomain nesting, lure keywords in path (verify-kyc)."
      }
    }
  },
  {
    "id": "bench37-32-t32-link-paypa1-typo",
    "testNumber": 32,
    "title": "Typosquatted Brand Login (paypa1)",
    "complaintContext": "Character-substitution lookalike domain",
    "expectedTier": "scam",
    "mode": "link",
    "label": "https://paypa1-account-verify.support/secure-login",
    "textSnapshot": "",
    "payloadText": "https://paypa1-account-verify.support/secure-login",
    "timestamp": "2026-12-06T14:40:23.999Z",
    "durationMs": 2218,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 95,
      "summary": "This URL uses a deceptive 'lookalike' brand name and suspicious domain structure commonly used in phishing attempts to steal account credentials.",
      "category": "Suspicious lookalike URL",
      "evidence": [
        {
          "title": "Brand Impersonation",
          "explanation": "The domain 'paypa1' uses a digit '1' to replace the letter 'l' in PayPal, a classic tactic to trick users into believing they are on a legitimate site.",
          "severity": "HIGH"
        },
        {
          "title": "Deceptive Path Keywords",
          "explanation": "The sub-path 'secure-login' is designed to create a false sense of security and urgency, which is common in credential harvesting scams.",
          "severity": "HIGH"
        },
        {
          "title": "Suspicious TLD",
          "explanation": "The use of the '.support' top-level domain for a login page is non-standard and often used by attackers because it is cheap and easy to register.",
          "severity": "MEDIUM"
        },
        {
          "title": "Unreliable Infrastructure",
          "explanation": "The domain does not resolve in public DNS and lacks a valid SSL certificate, which is highly unusual for a legitimate service provider.",
          "severity": "HIGH"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Lookalike / brand risk",
          "score": 95
        },
        {
          "name": "Domain & TLD risk",
          "score": 85
        },
        {
          "name": "Obfuscation / shortener",
          "score": 20
        },
        {
          "name": "Transport security",
          "score": 90
        }
      ],
      "recommended_actions": [
        "Do not click the link or enter any login credentials if you are directed to this page.",
        "Always access financial services by typing the official company domain (e.g., paypal.com) directly into your browser address bar.",
        "If you have already entered your password, immediately go to the official website and change your login credentials.",
        "Report this suspicious link to the official company's security or fraud reporting team."
      ],
      "limitations": "TruthLens did not render or open the webpage content and performed no WHOIS registration age checks; the analysis is based solely on the provided URL string structure and infrastructure telemetry.",
      "domain_intel": {
        "hostname": "paypa1-account-verify.support",
        "protocol": "https",
        "usesHttps": true,
        "dnsResolves": false,
        "isHomograph": false,
        "isShortener": false,
        "sslStatus": "unavailable",
        "notes": [
          "Domain does not currently resolve in public DNS."
        ]
      },
      "rule_audit": {
        "mode": "link",
        "ruleScore": 16,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "https",
            "label": "Encryption (HTTPS)",
            "status": "clear",
            "detail": "Uses HTTPS transport.",
            "weight": 0
          },
          {
            "id": "obfuscation",
            "label": "Host obfuscation",
            "status": "clear",
            "detail": "No raw IP, \"@\" redirect trick, or homograph encoding detected.",
            "weight": 0
          },
          {
            "id": "lookalike-brand",
            "label": "Brand impersonation",
            "status": "clear",
            "detail": "No obvious major bank/government brand spoofing in the hostname.",
            "weight": 0
          },
          {
            "id": "tld-path",
            "label": "Domain & path patterns",
            "status": "warning",
            "detail": "Detected 2 hyphens in domain.",
            "weight": 16,
            "matchedTokens": []
          }
        ],
        "summaryLine": "Rule engine flagged: domain & path patterns (16/100).",
        "promptContext": "RULE-BASED URL HEURISTICS (16/100):\n- [CLEAR] Encryption (HTTPS): Uses HTTPS transport.\n- [CLEAR] Host obfuscation: No raw IP, \"@\" redirect trick, or homograph encoding detected.\n- [CLEAR] Brand impersonation: No obvious major bank/government brand spoofing in the hostname.\n- [WARNING] Domain & path patterns: Detected 2 hyphens in domain."
      }
    }
  },
  {
    "id": "bench37-33-t33-link-prize-win",
    "testNumber": 33,
    "title": "Fake Amazon Festival Prize URL (.win)",
    "complaintContext": "High-abuse TLD prize giveaway phishing URL",
    "expectedTier": "scam",
    "mode": "link",
    "label": "https://amzn-festival-prize.win/claim-voucher",
    "textSnapshot": "",
    "payloadText": "https://amzn-festival-prize.win/claim-voucher",
    "timestamp": "2026-12-06T14:40:28.880Z",
    "durationMs": 4527,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 90,
      "summary": "This URL uses deceptive keywords to mimic a well-known brand and utilizes a suspicious, low-reputation domain extension to host a potential scam.",
      "category": "Suspicious lookalike URL",
      "evidence": [
        {
          "title": "Suspicious TLD",
          "explanation": "The '.win' top-level domain is frequently associated with low-quality or fraudulent marketing campaigns rather than legitimate corporate sites.",
          "severity": "HIGH"
        },
        {
          "title": "Misleading Domain Keywords",
          "explanation": "The domain combines 'amzn' (a common short form for Amazon) with 'festival-prize' to create a false sense of trust and urgency regarding a non-existent promotion.",
          "severity": "HIGH"
        },
        {
          "title": "Non-resolving infrastructure",
          "explanation": "The domain does not resolve in public DNS, which is a common characteristic of 'burner' domains used for temporary, malicious phishing campaigns.",
          "severity": "MEDIUM"
        },
        {
          "title": "Missing SSL details",
          "explanation": "The inability to verify an active SSL certificate for this domain suggests it is not a professionally managed or legitimate business website.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Lookalike / brand risk",
          "score": 95
        },
        {
          "name": "Domain & TLD risk",
          "score": 85
        },
        {
          "name": "Obfuscation / shortener",
          "score": 20
        },
        {
          "name": "Transport security",
          "score": 60
        }
      ],
      "recommended_actions": [
        "Do not click the link or provide any personal information if the site becomes accessible.",
        "Ignore any messages or notifications claiming you have won a prize from Amazon unless verified through the official app or website.",
        "If you have already interacted with the site, change your Amazon password immediately and enable two-factor authentication.",
        "Report the suspicious URL to your service provider or cybersecurity authorities if you received it via a direct message."
      ],
      "limitations": "This analysis relies on URL structure and provided infrastructure telemetry. TruthLens did not render the webpage content, verify registration age (WHOIS), or interact with the server. A lack of DNS resolution may indicate the domain has been taken down, but it should still be treated as high-risk.",
      "domain_intel": {
        "hostname": "amzn-festival-prize.win",
        "protocol": "https",
        "usesHttps": true,
        "dnsResolves": false,
        "isHomograph": false,
        "isShortener": false,
        "sslStatus": "unavailable",
        "notes": [
          "Domain does not currently resolve in public DNS."
        ]
      },
      "rule_audit": {
        "mode": "link",
        "ruleScore": 16,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "https",
            "label": "Encryption (HTTPS)",
            "status": "clear",
            "detail": "Uses HTTPS transport.",
            "weight": 0
          },
          {
            "id": "obfuscation",
            "label": "Host obfuscation",
            "status": "clear",
            "detail": "No raw IP, \"@\" redirect trick, or homograph encoding detected.",
            "weight": 0
          },
          {
            "id": "lookalike-brand",
            "label": "Brand impersonation",
            "status": "clear",
            "detail": "No obvious major bank/government brand spoofing in the hostname.",
            "weight": 0
          },
          {
            "id": "tld-path",
            "label": "Domain & path patterns",
            "status": "warning",
            "detail": "Detected 2 hyphens in domain.",
            "weight": 16,
            "matchedTokens": []
          }
        ],
        "summaryLine": "Rule engine flagged: domain & path patterns (16/100).",
        "promptContext": "RULE-BASED URL HEURISTICS (16/100):\n- [CLEAR] Encryption (HTTPS): Uses HTTPS transport.\n- [CLEAR] Host obfuscation: No raw IP, \"@\" redirect trick, or homograph encoding detected.\n- [CLEAR] Brand impersonation: No obvious major bank/government brand spoofing in the hostname.\n- [WARNING] Domain & path patterns: Detected 2 hyphens in domain."
      }
    }
  },
  {
    "id": "bench37-34-t34-link-bitly-short",
    "testNumber": 34,
    "title": "Shortened Reward Claim URL (bit.ly)",
    "complaintContext": "Opaque shortened destination hiding real host",
    "expectedTier": "suspicious",
    "mode": "link",
    "label": "https://bit.ly/3xClaimBonus99",
    "textSnapshot": "",
    "payloadText": "https://bit.ly/3xClaimBonus99",
    "timestamp": "2026-12-06T14:40:31.354Z",
    "durationMs": 2121,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 85,
      "summary": "This URL uses a redirection service to hide its true destination, combined with a suspicious lure, which is a classic tactic used in phishing campaigns.",
      "category": "Suspicious lookalike URL",
      "evidence": [
        {
          "title": "URL Shortener Usage",
          "explanation": "The use of bit.ly hides the actual destination of the link, preventing you from verifying where you are being sent before clicking.",
          "severity": "HIGH"
        },
        {
          "title": "Deceptive Path Keywords",
          "explanation": "The path segment 'claimbonus' is a common psychological trigger used in spam and phishing to lure users into clicking under the promise of free money or rewards.",
          "severity": "HIGH"
        },
        {
          "title": "Lack of Destination Context",
          "explanation": "There is no identifiable brand or official domain visible, which is standard for legitimate service notifications.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Lookalike / brand risk",
          "score": 40
        },
        {
          "name": "Domain & TLD risk",
          "score": 60
        },
        {
          "name": "Obfuscation / shortener",
          "score": 90
        },
        {
          "name": "Transport security",
          "score": 10
        }
      ],
      "recommended_actions": [
        "Do not click the link, as it is designed to conceal its true destination.",
        "Do not enter personal or financial information on any site linked from an unknown shortener.",
        "If you received this via text or email, block the sender immediately.",
        "Verify any 'bonus' or 'offer' directly through the official website or app of the company mentioned."
      ],
      "limitations": "TruthLens performed this analysis based on URL structure, infrastructure telemetry, and common fraud patterns. I did not open, render, or interact with the destination website, and I did not verify the ownership history of the domain.",
      "domain_intel": {
        "hostname": "bit.ly",
        "protocol": "https",
        "usesHttps": true,
        "dnsResolves": true,
        "isHomograph": false,
        "isShortener": true,
        "sslStatus": "valid",
        "sslIssuer": "Amazon",
        "notes": [
          "Uses a URL shortener that hides the final destination host.",
          "Public DNS record resolves.",
          "Valid TLS certificate issued by Amazon."
        ]
      },
      "rule_audit": {
        "mode": "link",
        "ruleScore": 44,
        "suggestedRisk": "MEDIUM",
        "checks": [
          {
            "id": "https",
            "label": "Encryption (HTTPS)",
            "status": "clear",
            "detail": "Uses HTTPS transport.",
            "weight": 0
          },
          {
            "id": "obfuscation",
            "label": "Host obfuscation",
            "status": "clear",
            "detail": "No raw IP, \"@\" redirect trick, or homograph encoding detected.",
            "weight": 0
          },
          {
            "id": "lookalike-brand",
            "label": "Brand impersonation",
            "status": "clear",
            "detail": "No obvious major bank/government brand spoofing in the hostname.",
            "weight": 0
          },
          {
            "id": "shortener",
            "label": "URL shortener",
            "status": "warning",
            "detail": "Uses \"bit.ly\", which hides the true destination domain until clicked.",
            "weight": 28
          },
          {
            "id": "tld-path",
            "label": "Domain & path patterns",
            "status": "flagged",
            "detail": "Detected lure keywords in path (claimbonus).",
            "weight": 16,
            "matchedTokens": [
              "claimbonus"
            ]
          }
        ],
        "summaryLine": "Rule engine flagged: url shortener, domain & path patterns (44/100).",
        "promptContext": "RULE-BASED URL HEURISTICS (44/100):\n- [CLEAR] Encryption (HTTPS): Uses HTTPS transport.\n- [CLEAR] Host obfuscation: No raw IP, \"@\" redirect trick, or homograph encoding detected.\n- [CLEAR] Brand impersonation: No obvious major bank/government brand spoofing in the hostname.\n- [WARNING] URL shortener: Uses \"bit.ly\", which hides the true destination domain until clicked.\n- [FLAGGED] Domain & path patterns: Detected lure keywords in path (claimbonus)."
      }
    }
  },
  {
    "id": "bench37-35-t35-link-tinyurl-rbi",
    "testNumber": 35,
    "title": "Shortened URL With RBI KYC Path (tinyurl)",
    "complaintContext": "URL shortener combined with financial KYC wording",
    "expectedTier": "suspicious",
    "mode": "link",
    "label": "https://tinyurl.com/rbi-kyc-update",
    "textSnapshot": "",
    "payloadText": "https://tinyurl.com/rbi-kyc-update",
    "timestamp": "2026-12-06T14:40:34.036Z",
    "durationMs": 2329,
    "httpStatus": 200,
    "result": {
      "verdict": "HIGH",
      "confidence": 90,
      "summary": "This URL uses a link shortener to hide its final destination, which is a common tactic to mask malicious sites and evade security filters.",
      "category": "Suspicious lookalike URL",
      "evidence": [
        {
          "title": "Use of URL Shortener",
          "explanation": "The address uses 'tinyurl.com', which prevents you from seeing the actual destination website before clicking, a major red flag for phishing attempts.",
          "severity": "HIGH"
        },
        {
          "title": "Deceptive Path Keywords",
          "explanation": "The path 'rbi-kyc-update' is designed to create a sense of trust and urgency by impersonating official Reserve Bank of India (RBI) procedures.",
          "severity": "HIGH"
        },
        {
          "title": "Lack of Transparency",
          "explanation": "Official government and banking institutions never use link-shortening services for important updates, as they obscure the true domain name.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Lookalike / brand risk",
          "score": 85
        },
        {
          "name": "Obfuscation / shortener",
          "score": 95
        },
        {
          "name": "Transport security",
          "score": 10
        }
      ],
      "recommended_actions": [
        "Do not click the link under any circumstances.",
        "If you received this via text or email, delete the message immediately.",
        "Navigate directly to the official RBI website by typing the address yourself into your browser.",
        "Never provide personal, banking, or KYC details on a page accessed through a shortened link."
      ],
      "limitations": "TruthLens did not open or render the webpage content, nor did we perform a WHOIS registration lookup. This analysis is based strictly on the structure of the provided URL and the inherent risks of URL-shortening services.",
      "domain_intel": {
        "hostname": "tinyurl.com",
        "protocol": "https",
        "usesHttps": true,
        "dnsResolves": true,
        "isHomograph": false,
        "isShortener": true,
        "sslStatus": "valid",
        "sslIssuer": "Google Trust Services",
        "notes": [
          "Uses a URL shortener that hides the final destination host.",
          "Public DNS record resolves.",
          "Valid TLS certificate issued by Google Trust Services."
        ]
      },
      "rule_audit": {
        "mode": "link",
        "ruleScore": 28,
        "suggestedRisk": "MEDIUM",
        "checks": [
          {
            "id": "https",
            "label": "Encryption (HTTPS)",
            "status": "clear",
            "detail": "Uses HTTPS transport.",
            "weight": 0
          },
          {
            "id": "obfuscation",
            "label": "Host obfuscation",
            "status": "clear",
            "detail": "No raw IP, \"@\" redirect trick, or homograph encoding detected.",
            "weight": 0
          },
          {
            "id": "lookalike-brand",
            "label": "Brand impersonation",
            "status": "clear",
            "detail": "No obvious major bank/government brand spoofing in the hostname.",
            "weight": 0
          },
          {
            "id": "shortener",
            "label": "URL shortener",
            "status": "warning",
            "detail": "Uses \"tinyurl.com\", which hides the true destination domain until clicked.",
            "weight": 28
          },
          {
            "id": "tld-path",
            "label": "Domain & path patterns",
            "status": "clear",
            "detail": "Standard domain structure without high-abuse TLD or phishing path lures.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine flagged: url shortener (28/100).",
        "promptContext": "RULE-BASED URL HEURISTICS (28/100):\n- [CLEAR] Encryption (HTTPS): Uses HTTPS transport.\n- [CLEAR] Host obfuscation: No raw IP, \"@\" redirect trick, or homograph encoding detected.\n- [CLEAR] Brand impersonation: No obvious major bank/government brand spoofing in the hostname.\n- [WARNING] URL shortener: Uses \"tinyurl.com\", which hides the true destination domain until clicked.\n- [CLEAR] Domain & path patterns: Standard domain structure without high-abuse TLD or phishing path lures."
      }
    }
  },
  {
    "id": "bench37-36-t36-link-safe-sbi",
    "testNumber": 36,
    "title": "Official State Bank of India Domain",
    "complaintContext": "Legitimate official .sbi banking portal",
    "expectedTier": "safe",
    "mode": "link",
    "label": "https://www.onlinesbi.sbi/personal",
    "textSnapshot": "",
    "payloadText": "https://www.onlinesbi.sbi/personal",
    "timestamp": "2026-12-06T14:40:37.301Z",
    "durationMs": 2912,
    "httpStatus": 200,
    "result": {
      "verdict": "LOW",
      "confidence": 95,
      "summary": "The URL follows standard patterns for the official State Bank of India website and does not show indicators of a phishing attempt.",
      "category": "Legitimate banking domain",
      "evidence": [
        {
          "title": "Official Domain Match",
          "explanation": "The domain 'onlinesbi.sbi' corresponds to the official SBI banking portal structure.",
          "severity": "LOW"
        },
        {
          "title": "Valid Transport Security",
          "explanation": "The URL uses HTTPS with a valid certificate from a trusted issuer, DigiCert Inc.",
          "severity": "LOW"
        },
        {
          "title": "Clean Domain Structure",
          "explanation": "No obfuscation, URL shortening, or suspicious subdomains were detected in the URL path.",
          "severity": "LOW"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Lookalike / brand risk",
          "score": 5
        },
        {
          "name": "Domain & TLD risk",
          "score": 0
        },
        {
          "name": "Obfuscation / shortener",
          "score": 0
        },
        {
          "name": "Transport security",
          "score": 100
        }
      ],
      "recommended_actions": [
        "Always ensure you are using an official bookmark for your banking site rather than clicking links from messages.",
        "Verify the URL matches exactly as shown in your browser address bar before entering login credentials.",
        "Ensure your browser's security features are enabled to flag malicious sites."
      ],
      "limitations": "TruthLens did not open or render the actual webpage content, analyze the HTML source code, or perform a deep WHOIS registration age check. This assessment is based solely on the URL structure and provided infrastructure telemetry.",
      "domain_intel": {
        "hostname": "www.onlinesbi.sbi",
        "protocol": "https",
        "usesHttps": true,
        "dnsResolves": true,
        "isHomograph": false,
        "isShortener": false,
        "sslStatus": "valid",
        "sslIssuer": "DigiCert Inc",
        "notes": [
          "Public DNS record resolves.",
          "Valid TLS certificate issued by DigiCert Inc."
        ]
      },
      "rule_audit": {
        "mode": "link",
        "ruleScore": 0,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "https",
            "label": "Encryption (HTTPS)",
            "status": "clear",
            "detail": "Uses HTTPS transport.",
            "weight": 0
          },
          {
            "id": "obfuscation",
            "label": "Host obfuscation",
            "status": "clear",
            "detail": "No raw IP, \"@\" redirect trick, or homograph encoding detected.",
            "weight": 0
          },
          {
            "id": "lookalike-brand",
            "label": "Official domain match",
            "status": "clear",
            "detail": "Hostname matches official SBI domain.",
            "weight": 0
          },
          {
            "id": "tld-path",
            "label": "Domain & path patterns",
            "status": "clear",
            "detail": "Standard domain structure without high-abuse TLD or phishing path lures.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine found no structural red flags in the URL.",
        "promptContext": "RULE-BASED URL HEURISTICS (0/100):\n- [CLEAR] Encryption (HTTPS): Uses HTTPS transport.\n- [CLEAR] Host obfuscation: No raw IP, \"@\" redirect trick, or homograph encoding detected.\n- [CLEAR] Official domain match: Hostname matches official SBI domain.\n- [CLEAR] Domain & path patterns: Standard domain structure without high-abuse TLD or phishing path lures."
      }
    }
  },
  {
    "id": "bench37-37-t37-link-safe-cybercrime",
    "testNumber": 37,
    "title": "Official India Cybercrime Reporting Portal",
    "complaintContext": "Legitimate .gov.in public cyber reporting domain",
    "expectedTier": "safe",
    "mode": "link",
    "label": "https://cybercrime.gov.in",
    "textSnapshot": "",
    "payloadText": "https://cybercrime.gov.in",
    "timestamp": "2026-12-06T14:40:42.212Z",
    "durationMs": 4557,
    "httpStatus": 200,
    "result": {
      "verdict": "LOW",
      "confidence": 90,
      "summary": "The URL matches the official Government of India cybercrime reporting portal, though the SSL certificate status should be verified through your browser for extra caution.",
      "category": "Official Government Portal",
      "evidence": [
        {
          "title": "Official domain structure",
          "explanation": "The domain 'cybercrime.gov.in' follows the naming convention for official Indian government websites.",
          "severity": "LOW"
        },
        {
          "title": "Legitimate Top-Level Domain",
          "explanation": "The '.gov.in' TLD is strictly restricted and reserved for governmental entities in India.",
          "severity": "LOW"
        },
        {
          "title": "Potential TLS/SSL issue",
          "explanation": "The provided telemetry flagged an invalid SSL certificate, which could indicate a temporary server configuration issue or a network interception; verify this by checking the padlock icon in your browser.",
          "severity": "MEDIUM"
        }
      ],
      "highlighted_phrases": [],
      "signal_scores": [
        {
          "name": "Lookalike / brand risk",
          "score": 5
        },
        {
          "name": "Domain & TLD risk",
          "score": 0
        },
        {
          "name": "Obfuscation / shortener",
          "score": 0
        },
        {
          "name": "Transport security",
          "score": 50
        }
      ],
      "recommended_actions": [
        "Check the browser address bar for a padlock icon to confirm the site identity.",
        "Ensure you typed the address correctly into your browser rather than clicking an unverified link.",
        "If your browser shows a certificate warning, do not enter any sensitive information and navigate away.",
        "Use official bookmarks or search engines to verify you are on the correct government site."
      ],
      "limitations": "TruthLens did not render the webpage content, perform active network scans, or check the specific server's certificate chain status. This analysis is based on the provided URL structure and telemetry metadata.",
      "domain_intel": {
        "hostname": "cybercrime.gov.in",
        "protocol": "https",
        "usesHttps": true,
        "dnsResolves": true,
        "isHomograph": false,
        "isShortener": false,
        "sslStatus": "invalid",
        "notes": [
          "Public DNS record resolves.",
          "Could not verify a valid trusted TLS certificate."
        ]
      },
      "rule_audit": {
        "mode": "link",
        "ruleScore": 0,
        "suggestedRisk": "LOW",
        "checks": [
          {
            "id": "https",
            "label": "Encryption (HTTPS)",
            "status": "clear",
            "detail": "Uses HTTPS transport.",
            "weight": 0
          },
          {
            "id": "obfuscation",
            "label": "Host obfuscation",
            "status": "clear",
            "detail": "No raw IP, \"@\" redirect trick, or homograph encoding detected.",
            "weight": 0
          },
          {
            "id": "lookalike-brand",
            "label": "Official domain match",
            "status": "clear",
            "detail": "Hostname matches official Income Tax / Gov India domain.",
            "weight": 0
          },
          {
            "id": "tld-path",
            "label": "Domain & path patterns",
            "status": "clear",
            "detail": "Standard domain structure without high-abuse TLD or phishing path lures.",
            "weight": 0
          }
        ],
        "summaryLine": "Rule engine found no structural red flags in the URL.",
        "promptContext": "RULE-BASED URL HEURISTICS (0/100):\n- [CLEAR] Encryption (HTTPS): Uses HTTPS transport.\n- [CLEAR] Host obfuscation: No raw IP, \"@\" redirect trick, or homograph encoding detected.\n- [CLEAR] Official domain match: Hostname matches official Income Tax / Gov India domain.\n- [CLEAR] Domain & path patterns: Standard domain structure without high-abuse TLD or phishing path lures."
      }
    }
  }
];
