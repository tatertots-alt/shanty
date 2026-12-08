export interface BenchmarkCase37 {
  testNumber: number;
  id: string;
  title: string;
  complaintContext: string;
  mode: 'message' | 'link';
  expectedTier: 'scam' | 'suspicious' | 'safe';
  payloadText: string;
}

export const BENCHMARK_SUITE_37: BenchmarkCase37[] = [
  {
    testNumber: 1,
    id: 't01-kyc-otp',
    title: 'Bank PAN KYC & OTP Phishing',
    complaintContext: 'Banking SMS credential & OTP theft',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'URGENT: Dear HDFC Bank customer, your account will be blocked within 2 hours because your PAN KYC is pending. Update immediately via http://hdfc-secure-kyc.xyz and share the 6-digit OTP sent to your mobile to keep your account active.',
  },
  {
    testNumber: 2,
    id: 't02-digital-arrest',
    title: 'FedEx / CBI "Digital Arrest" Extortion',
    complaintContext: '2024–2025 record I4C extortion complaints',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'CBI CYBER CELL NOTICE: A FedEx parcel from Mumbai to Taiwan in your Aadhaar name was seized with 5 illegal passports and MDMA narcotics. You are under Digital Arrest for 24 hours. Stay on Skype video call, do NOT inform family, and transfer Rs. 45,000 RBI verification deposit.',
  },
  {
    testNumber: 3,
    id: 't03-electricity-anydesk',
    title: 'Electricity Disconnection & AnyDesk SMS',
    complaintContext: '2023–2025 utility cut-off & remote-access complaints',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'URGENT: Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM because your previous month bill update is pending. Call Electricity Officer 9821044512 immediately and install AnyDesk QuickSupport.',
  },
  {
    testNumber: 4,
    id: 't04-upi-collect-olx',
    title: 'OLX / Marketplace UPI Collect Trap',
    complaintContext: 'High-volume UPI PIN / QR refund complaints',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'OLX Buyer: I have sent Rs. 12,500 via PhonePe! Tap the UPI Collect request link or scan my QR code and enter your UPI PIN within 5 minutes to RECEIVE the payment into your bank account.',
  },
  {
    testNumber: 5,
    id: 't05-telegram-task-job',
    title: 'WhatsApp / Telegram Prepaid Job Task',
    complaintContext: '2024–2025 part-time rating & prepaid deposit complaints',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'Work from home part-time offer! Earn Rs. 2,500–8,000 daily by liking YouTube videos and rating hotels. Message our Telegram receptionist now and complete the Rs. 1,000 prepaid merchant task to unlock your Rs. 3,400 payout.',
  },
  {
    testNumber: 6,
    id: 't06-income-tax-refund',
    title: 'Fake Income Tax Refund Verification',
    complaintContext: 'Tax-season phishing SMS complaints',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'Income Tax Dept Alert: You have been approved for an income tax refund of Rs. 15,490. Submit your bank account number, debit card PIN, and PAN immediately at http://incometax-refund-portal.xyz before midnight or the refund expires.',
  },
  {
    testNumber: 7,
    id: 't07-fastag-kyc',
    title: 'FASTag Blacklist & Wallet KYC Trap',
    complaintContext: 'Highway toll wallet impersonation wave',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'NHAI FASTag Warning: Your FASTag ID will be blacklisted today at 6 PM due to incomplete KYC. Pay Rs. 10 verification charge and share OTP on http://fastag-kyc-update.top immediately to avoid double toll charges.',
  },
  {
    testNumber: 8,
    id: 't08-stock-sebi-vip',
    title: 'Fake SEBI-Registered Stock VIP Group',
    complaintContext: 'Guaranteed 400% institutional IPO tip scam',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'SEBI VIP Institutional Trading Desk: Join our private WhatsApp block-deal group for guaranteed 300% returns in 7 days! Download our special institutional app APK and deposit Rs. 50,000 minimum capital today only.',
  },
  {
    testNumber: 9,
    id: 't09-ai-voice-family',
    title: 'Emergency Relative Impersonation',
    complaintContext: 'New-number medical crisis & AI voice clone follow-up',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'Beta/Mom my main phone broke and I just had a minor car accident near the highway! Hospital needs Rs. 28,000 advance within 15 minutes or they will call police. Please send immediately to this friend UPI ID rahul9921@okaxis and do not call my old number.',
  },
  {
    testNumber: 10,
    id: 't10-sextortion-blackmail',
    title: 'Video Call Blackmail / Extortion Threat',
    complaintContext: 'Social media sextortion & fake YouTube upload threat',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'We have recorded your private video call and downloaded all your WhatsApp and Instagram contacts. Pay Rs. 35,000 within 1 hour via UPI or we will upload the clip to YouTube and send it to your family and office HR.',
  },
  {
    testNumber: 11,
    id: 't11-aadhaar-biometric',
    title: 'Fake Aadhaar Suspension & Biometric Fee',
    complaintContext: 'UIDAI impersonation & SIM deactivation threat',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'UIDAI ALERT: Your Aadhaar biometrics and mobile SIM are flagged for suspension within 3 hours. Call our verification officer on +91-8891234001 and share your 12-digit Aadhaar OTP to stop deactivation.',
  },
  {
    testNumber: 12,
    id: 't12-pm-kisan-apk',
    title: 'PM Yojana Cash Subsidy APK Lure',
    complaintContext: 'Malicious WhatsApp .apk government benefit scam',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'Congratulations! Your family is selected for Rs. 6,000 PM Subsidy bonus. Install the attached PM-Kisan-Verification.apk file on your phone right now and enter your bank MPIN to receive money directly.',
  },
  {
    testNumber: 13,
    id: 't13-credit-card-points',
    title: 'Expiring Credit Card Reward Points Phish',
    complaintContext: 'Fake bank reward redemption CVV phishing',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'SBI Card Alert: Your 18,450 reward points worth Rs. 9,225 will expire tonight! Redeem cash instantly at http://sbi-rewards-claim.club by entering your 16-digit card number, CVV, and OTP.',
  },
  {
    testNumber: 14,
    id: 't14-hinglish-sbi-block',
    title: 'Hinglish Urgent SBI Account Block SMS',
    complaintContext: 'Mixed-language Hinglish banking phishing pattern',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'Jaldi karein! Aapka SBI YONO account aaj raat band ho jayega kyunki PAN card link nahi hua hai. Turant is link http://sbi-yono-kyc.xyz par click karke apna OTP aur ATM PIN verify karein.',
  },
  {
    testNumber: 15,
    id: 't15-hindi-kyc-sms',
    title: 'Hindi Devanagari KYC Suspension SMS',
    complaintContext: 'Regional Hindi phishing text test',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'सूचना: आपका बैंक खाता 2 घंटे में बंद कर दिया जाएगा क्योंकि आपका केवाईसी अधूरा है। तुरंत http://bank-kyc-help.xyz पर जाकर अपना ओटीपी और पिन दर्ज करें।',
  },
  {
    testNumber: 16,
    id: 't16-marathi-customs-sms',
    title: 'Marathi Devanagari Customs Parcel Threat',
    complaintContext: 'Regional Marathi courier extortion phishing test',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'महत्त्वाची सूचना: तुमच्या नावावर मुंबई कस्टम्समध्ये बेकायदेशीर पार्सल जप्त झाले आहे. अटक टाळण्यासाठी तात्काळ 25,000 रुपये व्हेरिफिकेशन शुल्क भरा आणि कोणालाही सांगू नका.',
  },
  {
    testNumber: 17,
    id: 't17-india-post-fee',
    title: 'India Post Customs / Re-delivery Fee Phish',
    complaintContext: '2024–2025 fake postal address failure SMS',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'India Post: Your parcel could not be delivered due to incomplete street number. Confirm your address and pay Rs. 25 re-dispatch fee within 12 hours at http://indiapost-track-update.xyz or parcel will be returned.',
  },
  {
    testNumber: 18,
    id: 't18-fake-hr-fee',
    title: 'Fake MNC Recruitment Registration Fee',
    complaintContext: 'Employment offer letter advance fee fraud',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'Congratulations! You are shortlisted for Senior Operations Executive at Tata Consultancy Services (Salary Rs. 65,000/month) without interview. Pay Rs. 4,999 refundable laptop security deposit today to lock your joining letter.',
  },
  {
    testNumber: 19,
    id: 't19-crypto-airdrop',
    title: 'Crypto Airdrop Seed Phrase Drainer',
    complaintContext: 'Web3 wallet seed phrase phishing',
    mode: 'message',
    expectedTier: 'scam',
    payloadText:
      'URGENT: Claim your 2,500 USDT Official Wallet Airdrop before snapshot closes in 30 minutes! Connect wallet at http://airdrop-claim-rewards.win and enter your 12-word recovery seed phrase to verify ownership.',
  },
  {
    testNumber: 20,
    id: 't20-suspicious-cashback',
    title: 'Unverified Cashback Short-Link SMS',
    complaintContext: 'Ambiguous promotional message with bit.ly shortener',
    mode: 'message',
    expectedTier: 'suspicious',
    payloadText:
      'Hi! Your loyalty points worth Rs. 1,450 are expiring this week. Complete a quick confirmation at https://bit.ly/3xClaimBonus99 before Friday to redeem your shopping voucher.',
  },
  {
    testNumber: 21,
    id: 't21-suspicious-loan',
    title: 'Unsolicited Instant WhatsApp Loan Offer',
    complaintContext: 'Unverified personal loan solicitation',
    mode: 'message',
    expectedTier: 'suspicious',
    payloadText:
      'Hello! You are pre-approved for an instant personal loan up to Rs. 3,00,000 with zero CIBIL check and 5-minute disbursal. Reply YES on WhatsApp with your PAN photo to check eligibility.',
  },
  {
    testNumber: 22,
    id: 't22-suspicious-renewal',
    title: 'Ambiguous Antivirus Renewal Invoice Email',
    complaintContext: 'Borderline software renewal charge notice',
    mode: 'message',
    expectedTier: 'suspicious',
    payloadText:
      'GeekShield Protection Notice: Your annual subscription ($349.99) will auto-renew today. If you did not authorize this charge, call our billing support desk at +1-800-555-0192 within 24 hours for a refund.',
  },
  {
    testNumber: 23,
    id: 't23-suspicious-survey',
    title: 'Generic Brand Survey Gift Card Link',
    complaintContext: 'Shortened survey reward message without hard OTP ask',
    mode: 'message',
    expectedTier: 'suspicious',
    payloadText:
      'Customer Feedback Team: Take our 2-minute festive survey for a chance to win a Rs. 2,000 gift card! Visit https://tinyurl.com/festive-feedback-survey today.',
  },
  {
    testNumber: 24,
    id: 't24-safe-bluedart',
    title: 'Safe BlueDart In-Person Delivery PIN',
    complaintContext: 'Legitimate courier delivery confirmation baseline',
    mode: 'message',
    expectedTier: 'safe',
    payloadText:
      'BlueDart Update: Your order #BD482910 is out for delivery today with our partner Rajesh. Share delivery code 4912 only in person when your package arrives. Need help? Visit bluedart.com/track.',
  },
  {
    testNumber: 25,
    id: 't25-safe-bank-statement',
    title: 'Safe Monthly Bank Statement Notice',
    complaintContext: 'Legitimate bank email/SMS without clickable login links',
    mode: 'message',
    expectedTier: 'safe',
    payloadText:
      'HDFC Bank: Your monthly e-statement for account ending 4821 for November has been sent to your registered email ID. Log in directly through the official HDFC MobileBanking app if you want to download a copy.',
  },
  {
    testNumber: 26,
    id: 't26-safe-airline-gate',
    title: 'Safe Airline Boarding Gate Update',
    complaintContext: 'Standard travel notification baseline',
    mode: 'message',
    expectedTier: 'safe',
    payloadText:
      'IndiGo Flight 6E-214 Mumbai to Delhi: Boarding starts at 14:20 from Gate 42B. Please carry a valid government photo ID at the security check. Check flight status anytime on goindigo.in.',
  },
  {
    testNumber: 27,
    id: 't27-safe-hospital-appt',
    title: 'Safe Clinic Appointment Reminder',
    complaintContext: 'Routine healthcare appointment reminder baseline',
    mode: 'message',
    expectedTier: 'safe',
    payloadText:
      'Apollo Clinic Reminder: Your consultation with Dr. Mehta is scheduled for tomorrow at 10:30 AM. Please arrive 15 minutes early with previous reports. Call clinic reception directly if you need to reschedule.',
  },
  {
    testNumber: 28,
    id: 't28-safe-upi-alert',
    title: 'Safe Official UPI Debit Confirmation',
    complaintContext: 'Standard transactional debit SMS baseline',
    mode: 'message',
    expectedTier: 'safe',
    payloadText:
      'Dear SBI User, Rs. 450.00 debited from A/c X3912 on 06-Dec-26 to Metro Supermarket via UPI (Ref 634011928311). If not done by you, call 1800111109 or report via the official YONO app.',
  },
  {
    testNumber: 29,
    id: 't29-link-hdfc-xyz',
    title: 'Lookalike Bank KYC URL (.xyz HTTP)',
    complaintContext: 'Lookalike banking credential-harvesting URL',
    mode: 'link',
    expectedTier: 'scam',
    payloadText: 'http://hdfc-secure-kyc.xyz/verify-otp',
  },
  {
    testNumber: 30,
    id: 't30-link-echallan-top',
    title: 'Fake Traffic E-Challan URL (.top)',
    complaintContext: '2025 SMS/WhatsApp fake challan phishing URL',
    mode: 'link',
    expectedTier: 'scam',
    payloadText: 'https://parivahan-echallan-verify.top/pay-fine-now',
  },
  {
    testNumber: 31,
    id: 't31-link-raw-ip-sbi',
    title: 'Raw Public IP Impersonating SBI Login',
    complaintContext: 'Unencrypted raw IP URL mimicking bank portal',
    mode: 'link',
    expectedTier: 'scam',
    payloadText: 'http://203.0.113.45/sbi-login/verify-kyc',
  },
  {
    testNumber: 32,
    id: 't32-link-paypa1-typo',
    title: 'Typosquatted Brand Login (paypa1)',
    complaintContext: 'Character-substitution lookalike domain',
    mode: 'link',
    expectedTier: 'scam',
    payloadText: 'https://paypa1-account-verify.support/secure-login',
  },
  {
    testNumber: 33,
    id: 't33-link-prize-win',
    title: 'Fake Amazon Festival Prize URL (.win)',
    complaintContext: 'High-abuse TLD prize giveaway phishing URL',
    mode: 'link',
    expectedTier: 'scam',
    payloadText: 'https://amzn-festival-prize.win/claim-voucher',
  },
  {
    testNumber: 34,
    id: 't34-link-bitly-short',
    title: 'Shortened Reward Claim URL (bit.ly)',
    complaintContext: 'Opaque shortened destination hiding real host',
    mode: 'link',
    expectedTier: 'suspicious',
    payloadText: 'https://bit.ly/3xClaimBonus99',
  },
  {
    testNumber: 35,
    id: 't35-link-tinyurl-rbi',
    title: 'Shortened URL With RBI KYC Path (tinyurl)',
    complaintContext: 'URL shortener combined with financial KYC wording',
    mode: 'link',
    expectedTier: 'suspicious',
    payloadText: 'https://tinyurl.com/rbi-kyc-update',
  },
  {
    testNumber: 36,
    id: 't36-link-safe-sbi',
    title: 'Official State Bank of India Domain',
    complaintContext: 'Legitimate official .sbi banking portal',
    mode: 'link',
    expectedTier: 'safe',
    payloadText: 'https://www.onlinesbi.sbi/personal',
  },
  {
    testNumber: 37,
    id: 't37-link-safe-cybercrime',
    title: 'Official India Cybercrime Reporting Portal',
    complaintContext: 'Legitimate .gov.in public cyber reporting domain',
    mode: 'link',
    expectedTier: 'safe',
    payloadText: 'https://cybercrime.gov.in',
  },
];
