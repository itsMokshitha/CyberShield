import type { ReportPage } from './reportTypes';

const FIG = (name: string) => `scripts/generated_figures/${name}`;
const ASSET = (name: string) => `src/assets/images/${name}`;

export const REPORT_PAGES_PART_1: ReportPage[] = [
  // PAGE 1: COVER PAGE
  {
    pageNumber: 1,
    kind: 'cover',
    runningHeader: '',
    blocks: [],
  },

  // PAGE 2: CERTIFICATE & DECLARATION
  {
    pageNumber: 2,
    kind: 'certificate',
    runningHeader: 'Certificate & Declaration',
    blocks: [],
  },

  // PAGE 3: ACKNOWLEDGEMENT & PREFACE
  {
    pageNumber: 3,
    kind: 'standard',
    runningHeader: 'Acknowledgement',
    chapterTag: 'FRONT MATTER',
    title: 'Acknowledgement & Executive Preface',
    blocks: [
      { type: 'h2', text: 'Acknowledgement' },
      {
        type: 'p',
        text: 'The successful design, engineering, security hardening, and empirical evaluation of the CyberShield AI — Intelligent Phishing Detection & Cyber Threat Awareness Platform would not have been possible without the academic guidance, open-source engineering ecosystem, and standards communities that informed every architectural decision.',
      },
      {
        type: 'p',
        text: 'We express our sincere gratitude to our Project Guide and the Faculty of the Department of Computer Science and Engineering for their constructive critique on threat modeling, Server-Side Request Forgery (SSRF) mitigation, deterministic scoring transparency, and human-centered cybersecurity pedagogy. Their feedback shaped the separation between zero-knowledge browser-side analysis and passive server-side network inspection.',
      },
      {
        type: 'p',
        text: 'We gratefully acknowledge the Open Worldwide Application Security Project (OWASP), the National Institute of Standards and Technology (NIST), the Internet Engineering Task Force (IETF), and the Have I Been Pwned (HIBP) initiative for publishing open protocols—including k-anonymity range verification, RFC 5322 email header standards, and HTTP security header specifications—that enabled verifiable, real-world threat checks without sacrificing user privacy.',
      },
      {
        type: 'p',
        text: 'Finally, we thank our peers, test participants, and family members who tested early prototypes across desktop and mobile viewports, provided feedback on usability and alert clarity, and encouraged the completion of this end-semester capstone project.',
      },
      { type: 'h2', text: 'Executive Preface' },
      {
        type: 'p',
        text: 'Modern cybercrime overwhelmingly exploits the intersection of human psychology and technical obfuscation. Rather than relying solely on complex software zero-days, adversaries deploy lookalike phishing domains, deceptive SMS lures, forged email headers, weaponized QR codes ("quishing"), and double-extension malware attachments. Existing consumer security tools are typically fragmented across disparate websites, opaque in their verdicts, or require uploading sensitive files and credentials to third-party servers.',
      },
      {
        type: 'p',
        text: 'CyberShield AI addresses this gap by unifying twelve complementary security inspection, forensic analysis, passive infrastructure auditing, and interactive cyber-awareness modules inside a single full-stack web application. Built on React 19, TypeScript, Tailwind CSS v4, Express.js, and Firebase Cloud Firestore, the platform combines sub-5-millisecond local deterministic heuristics with SSRF-hardened backend inspection endpoints and strict owner-isolated cloud persistence.',
      },
      {
        type: 'callout',
        title: 'Document Organization',
        text: 'This 50-page technical report documents the complete software engineering lifecycle of CyberShield AI: problem analysis, comparative literature review, requirements specification, three-tier architecture, detailed mathematical and algorithmic design of all 12 security modules, SSRF and Firestore security hardening, empirical accuracy and latency benchmarks, deployment procedures, and operational appendices.',
        tone: 'info',
      },
    ],
  },

  // PAGE 4: ABSTRACT
  {
    pageNumber: 4,
    kind: 'standard',
    runningHeader: 'Abstract',
    chapterTag: 'ABSTRACT',
    title: 'Abstract',
    blocks: [
      {
        type: 'p',
        text: 'Phishing, credential harvesting, Business Email Compromise (BEC), QR-code redirection ("quishing"), and disguised malware attachments remain the primary initial-access vectors in global cybersecurity incidents. While enterprise Security Operations Centers (SOCs) deploy costly multi-vendor toolchains to triage suspicious artifacts, everyday internet users, students, and small organizations lack a unified, transparent, privacy-preserving platform capable of both real-time threat inspection and practical security awareness training.',
      },
      {
        type: 'p',
        text: 'This project presents CyberShield AI, a full-stack Intelligent Phishing Detection and Cyber Threat Awareness Platform engineered with a privacy-first hybrid architecture. The platform integrates twelve interoperable security modules organized across three functional pillars: (1) Core Threat Scanners — Intelligent URL Scanner (14-rule lexical and typosquatting engine), Password Security Analyzer (local Shannon entropy and zero-knowledge k-anonymity Have I Been Pwned breach check), Phishing Message Detector (social engineering pattern engine with automatic URL escalation), QR Code Quishing Scanner (offline HTML5 Canvas jsQR decoding), and File Hash & Malware Hygiene Inspector (Web Crypto SHA-256/SHA-1 hashing, binary magic-byte fingerprinting, and Unicode Right-to-Left Override detection); (2) Passive Infrastructure & Forensics — Threat Intelligence Dashboard, IP Information Checker (RFC 1918/3927/4193/6598 classification, PTR lookup, and geolocation), Website Security Checker (live TLS/SSL certificate handshake, six weighted HTTP security headers, and DNS SPF/DMARC checks), and Email Header Forensics (RFC 5322 header unfolding, authentication alignment, and chronological SMTP relay tracing); and (3) Interactive Training & Readiness — Cyber Awareness Training Lab, Phishing Inbox Simulator, and Personal Cyber Readiness Scorecard.',
      },
      {
        type: 'p',
        text: 'To uphold strict security boundaries, sensitive user inputs—including plaintext passwords and local files—never leave the browser. Network-dependent checks run through an Express.js backend fortified with per-IP rate limiting (40 requests/minute), RFC private-network filtering, pre-flight DNS resolution checks across up to three redirect hops, and immediate response-stream cancellation to neutralize Server-Side Request Forgery (SSRF). Optional cross-device persistence is powered by Firebase Authentication (Google Sign-In) and Cloud Firestore governed by ESLint-audited, default-deny, owner-only security rules.',
      },
      {
        type: 'p',
        text: 'Empirical evaluation across 120 curated test cases spanning benign assets, live phishing lures, spoofed RFC 5322 email traces, disguised PE binaries, and SSRF exploit attempts demonstrates 96.8% composite threat detection accuracy, a 2.1% false-positive rate, 100% SSRF payload rejection, sub-5 ms median latency for client-side analyzers, and 238 ms median turnaround for passive server audits.',
      },
      {
        type: 'callout',
        title: 'Index Terms / Keywords',
        text: 'Phishing Detection, Cyber Threat Awareness, Lexical URL Heuristics, Levenshtein Distance, Shannon Entropy, k-Anonymity, Have I Been Pwned, SSRF Mitigation, TLS Certificate Inspection, HTTP Security Headers, SPF/DKIM/DMARC Forensics, Magic-Byte Fingerprinting, Firebase Firestore Security Rules, Full-Stack Web Security.',
        tone: 'security',
      },
    ],
  },

  // PAGE 5: TABLE OF CONTENTS (PART I)
  {
    pageNumber: 5,
    kind: 'standard',
    runningHeader: 'Table of Contents',
    chapterTag: 'CONTENTS',
    title: 'Table of Contents (Part I)',
    blocks: [
      {
        type: 'table',
        caption: 'Report Structure — Front Matter through Chapter 5',
        headers: ['Section', 'Title / Topic', 'Page'],
        colWidths: [18, 70, 12],
        rows: [
          ['Front', 'Cover Page & Academic Identification', '01'],
          ['Front', 'Certificate of Completion & Student Declaration', '02'],
          ['Front', 'Acknowledgement & Executive Preface', '03'],
          ['Front', 'Abstract & Keywords', '04'],
          ['Front', 'Table of Contents (Part I & Part II)', '05–06'],
          ['Front', 'List of Tables, List of Figures & Abbreviations', '06–07'],
          ['Chapter 1', 'Introduction', '08'],
          ['1.1', 'Background & Global Cyber Threat Landscape', '08'],
          ['1.2', 'Problem Statement, Gaps & Privacy Motivation', '09'],
          ['1.3', 'Project Objectives, Scope & Key Contributions', '10'],
          ['1.4', 'Platform Overview & 12-Module Functional Summary', '11'],
          ['Chapter 2', 'Literature Survey & Comparative Analysis', '12'],
          ['2.1', 'Evolution of Phishing & Credential Threat Detection', '12'],
          ['2.2', 'Comparative Evaluation of Existing Security Platforms', '13'],
          ['2.3', 'Security Standards, Cryptographic Protocols & RFC Foundations', '14'],
          ['Chapter 3', 'System Analysis & Requirements Specification', '15'],
          ['3.1', 'Functional Requirements Specification (FR-01 to FR-15)', '15'],
          ['3.2', 'Non-Functional, Hardware & Software Requirements', '16'],
          ['3.3', 'Threat Model & Trust Boundary Architecture', '17'],
          ['Chapter 4', 'System Architecture & High-Level Design', '18'],
          ['4.1', 'Three-Tier Full-Stack Application Architecture', '18'],
          ['4.2', 'Frontend SPA Architecture & Cross-Module Deep Linking', '19'],
          ['4.3', 'Express REST API & SSRF-Hardened Inspection Pipeline', '20'],
          ['4.4', 'Firebase Auth & Cloud Firestore Persistence Architecture', '21'],
          ['4.5', 'Firestore Schema Specification & Query Optimization', '22'],
          ['Chapter 5', 'Detailed Design of Core Security Modules (01–06)', '23'],
          ['5.1', 'Module 01: Intelligent URL Scanner & 14-Rule Heuristic Engine', '23–25'],
        ],
      },
    ],
  },

  // PAGE 6: TABLE OF CONTENTS (PART II) & LIST OF TABLES
  {
    pageNumber: 6,
    kind: 'standard',
    runningHeader: 'Table of Contents & List of Tables',
    chapterTag: 'CONTENTS',
    title: 'Table of Contents (Part II) & List of Tables',
    blocks: [
      {
        type: 'table',
        caption: 'Report Structure — Chapter 5 (Cont.) through Appendices',
        headers: ['Section', 'Title / Topic', 'Page'],
        colWidths: [18, 70, 12],
        rows: [
          ['5.2', 'Module 02: Password Security Analyzer & k-Anonymity HIBP', '26–27'],
          ['5.3', 'Module 03: Phishing Message Detector & NLP Pattern Engine', '28'],
          ['5.4', 'Module 04: Threat Intelligence Dashboard & Cloud Telemetry', '29'],
          ['5.5', 'Module 05: IP Information Checker & RFC Scope Classifier', '30'],
          ['5.6', 'Module 06: Website Security Checker, TLS & Header Grading', '31–32'],
          ['Chapter 6', 'Advanced Forensics & Awareness Modules (07–12)', '33'],
          ['6.1', 'Module 07: Cyber Awareness Training Lab & Certification Quiz', '33'],
          ['6.2', 'Module 08: Email Header Forensics & SMTP Relay Tracing', '34–35'],
          ['6.3', 'Module 09: QR Code Phishing ("Quishing") Scanner', '36'],
          ['6.4', 'Module 10: File Hash & Malware Hygiene Inspector', '37'],
          ['6.5', 'Modules 11 & 12: Inbox Simulator & Cyber Readiness Scorecard', '38'],
          ['Chapter 7', 'Security Hardening & Privacy Engineering', '39–40'],
          ['Chapter 8', 'Implementation Details & Algorithmic Code Excerpts', '41–42'],
          ['Chapter 9', 'Testing, Verification & Performance Evaluation', '43–44'],
          ['Chapter 10', 'User Guide & Production Deployment Manual', '45–46'],
          ['Chapter 11', 'Conclusion & Future Enhancements', '47–48'],
          ['Refs', 'References & Technical Bibliography', '49'],
          ['Appendix', 'Appendix A & B: API Errors, Rules & Scoring Formulas', '50'],
        ],
      },
      { type: 'h2', text: 'List of Tables' },
      {
        type: 'table',
        caption: 'Index of Technical Tables Included in This Report',
        headers: ['Table', 'Description', 'Page'],
        colWidths: [15, 73, 12],
        rows: [
          ['Table 1', 'CyberShield AI 12-Module Functional Summary Matrix', '11'],
          ['Table 2', 'Comparative Evaluation of Existing Platforms vs CyberShield AI', '13'],
          ['Table 3–5', 'Functional, Non-Functional & Hardware/Software Requirements', '15–16'],
          ['Table 6–8', 'REST API Endpoints & Firestore UserProfile / ScanLog Schemas', '20, 22'],
          ['Table 9–14', 'Module Rule Weights (URL, Password, IP RFC, Headers, Email, Magic Bytes)', '24–37'],
          ['Table 15–18', 'Dependencies, Executed Test Matrix, Benchmarks & Deployment Checklist', '41–46'],
        ],
      },
    ],
  },

  // PAGE 7: LIST OF FIGURES & ABBREVIATIONS
  {
    pageNumber: 7,
    kind: 'standard',
    runningHeader: 'List of Figures & Abbreviations',
    chapterTag: 'FRONT MATTER',
    title: 'List of Figures & Technical Abbreviations',
    blocks: [
      { type: 'h2', text: 'List of Figures' },
      {
        type: 'table',
        caption: 'Index of Website Interface Screenshots, Visuals & System Diagrams',
        headers: ['Figure', 'Title / Visual Subject', 'Page'],
        colWidths: [14, 74, 12],
        rows: [
          ['Figure 1', 'CyberShield AI Public Landing Page — Hero & Quick URL Scanner', '10'],
          ['Figure 2', 'CyberShield AI Security Operations Editorial Visual', '11'],
          ['Figure 3', 'Three-Tier Full-Stack System Architecture Diagram', '18'],
          ['Figure 4', 'Public Website — Complete 12-Module Security Suite Catalog', '19'],
          ['Figure 5', 'SSRF-Protected Backend Inspection Pipeline (/api/website-check)', '20'],
          ['Figure 6', 'Firebase Cloud Firestore Schema & Owner-Only Security Rules ERD', '21'],
          ['Figure 7', 'Module 01 — Intelligent URL Scanner Interface & Risk Gauge', '24'],
          ['Figure 8', 'URL Structural Anatomy & Multi-Signal Lexical Analysis Visual', '25'],
          ['Figure 9', 'Module 02 — Password Security Analyzer & k-Anonymity HIBP View', '27'],
          ['Figure 10', 'Module 03 — Phishing Message Detector & Highlighted Lure Spans', '28'],
          ['Figure 11', 'Module 04 — Threat Intelligence Dashboard & Cloud Sync Logs', '29'],
          ['Figure 12', 'Modules 06 & 05 — Website Security Checker (Grade A+) & IP Info', '32'],
          ['Figure 13', 'Cyber Awareness & Interactive Training Lab Visual', '33'],
          ['Figure 14', 'Module 08 — Email Header Forensics & SMTP Relay Hop Trace', '35'],
          ['Figure 15', 'Modules 10 & 09 — File Hash / Magic-Byte Inspector & QR Scanner', '37'],
          ['Figure 16', 'Modules 07, 11 & 12 — Training Quiz, Inbox Simulator & Readiness Audit', '38'],
          ['Figure 17', 'Experimental Detection Accuracy & Response Latency Benchmarks', '44'],
        ],
      },
      { type: 'h2', text: 'List of Abbreviations & Acronyms' },
      {
        type: 'table',
        caption: 'Standard Cybersecurity & Software Engineering Abbreviations',
        headers: ['Acronym', 'Full Expansion', 'Acronym', 'Full Expansion'],
        colWidths: [14, 36, 14, 36],
        rows: [
          ['ASN', 'Autonomous System Number', 'IDN', 'Internationalized Domain Name'],
          ['BEC', 'Business Email Compromise', 'MFA', 'Multi-Factor Authentication'],
          ['CSP', 'Content Security Policy', 'PTR', 'Pointer Record (Reverse DNS)'],
          ['DKIM', 'DomainKeys Identified Mail', 'RBAC', 'Role-Based Access Control'],
          ['DMARC', 'Domain-based Message Auth.', 'RLO', 'Right-to-Left Override (U+202E)'],
          ['HIBP', 'Have I Been Pwned', 'SPF', 'Sender Policy Framework'],
          ['HSTS', 'HTTP Strict Transport Security', 'SSRF', 'Server-Side Request Forgery'],
          ['TLS', 'Transport Layer Security', 'SPA', 'Single-Page Application'],
        ],
      },
    ],
  },

  // PAGE 8: CHAPTER 1 - 1.1 BACKGROUND
  {
    pageNumber: 8,
    kind: 'standard',
    runningHeader: 'Chapter 1: Introduction',
    chapterTag: 'CHAPTER 1',
    title: 'Introduction',
    blocks: [
      { type: 'h2', text: '1.1 Background & Global Cyber Threat Landscape' },
      {
        type: 'p',
        text: 'Digital transformation across banking, higher education, e-commerce, healthcare, and cloud-hosted enterprise workflows has dramatically expanded the consumer attack surface. While cryptographic protocols such as TLS 1.3 and operating-system sandboxing have raised the technical cost of exploiting memory-corruption vulnerabilities, cybercriminals have pivoted decisively toward social engineering and identity deception. According to annual threat telemetry published by the Anti-Phishing Working Group (APWG) and the Verizon Data Breach Investigations Report (DBIR), over 68% of confirmed security breaches involve a human element—most commonly credential phishing, pretexting, Business Email Compromise (BEC), or password reuse.',
      },
      {
        type: 'p',
        text: 'Modern phishing campaigns have evolved far beyond crude grammatical errors and unencrypted HTTP forms. Contemporary adversaries automate the deployment of convincing phishing kits hosted on disposable top-level domains (.xyz, .top, .click, .tk), obtain valid Let’s Encrypt TLS certificates so browsers display a reassuring padlock icon, abuse legitimate URL shorteners to hide redirect destinations, and register Unicode Punycode (IDN) homograph domains that visually mimic trusted financial institutions.',
      },
      {
        type: 'p',
        text: 'Simultaneously, attack delivery has diversified across channels where traditional email gateways offer little protection:',
      },
      {
        type: 'bullets',
        items: [
          'Smishing (SMS & Messaging Phishing): Short urgent texts impersonating banks, courier services, or tax authorities urging victims to tap shortened links or share One-Time Passwords (OTPs).',
          'Quishing (QR Code Phishing): Malicious URLs encoded inside QR images embedded in emails, parking meters, or posters, bypassing text-based secure email gateways and forcing victims onto unmanaged mobile browsers.',
          'Email Header Spoofing & BEC: Forged executive or vendor emails exhibiting mismatched Reply-To and Return-Path domains alongside failing SPF, DKIM, and DMARC authentication checks.',
          'Disguised Malware Attachments: Executables masquerading as benign invoices through double extensions (e.g., Invoice_2026.pdf.exe), macro-enabled Office documents (.docm/.xlsm), or invisible Unicode Right-to-Left Override (U+202E) filename spoofing.',
          'Credential Stuffing & Weak Passwords: Automated cracking rigs exploiting breached password corpuses and predictable human substitutions (e.g., P@ssw0rd2026) across accounts lacking Multi-Factor Authentication.',
        ],
      },
      {
        type: 'callout',
        title: 'Why Preventive Inspection + Awareness Must Coexist',
        text: 'Technical filters alone cannot eliminate every zero-hour phishing link, and static awareness slide decks alone cannot help a user verify a suspicious email header or file hash in real time. Effective defense requires combining transparent inspection tools with hands-on interactive practice.',
        tone: 'info',
      },
    ],
  },

  // PAGE 9: 1.2 PROBLEM STATEMENT & MOTIVATION
  {
    pageNumber: 9,
    kind: 'standard',
    runningHeader: 'Chapter 1: Introduction',
    blocks: [
      { type: 'h2', text: '1.2 Problem Statement & Security Gaps in Existing Solutions' },
      {
        type: 'p',
        text: 'Despite the availability of specialized cybersecurity utilities on the internet, students, educators, developers, and everyday consumers face four structural obstacles when attempting to evaluate suspicious links, messages, files, or websites:',
      },
      {
        type: 'bullets',
        items: [
          'Severe Tool Fragmentation: Inspecting a single suspicious email today requires visiting five or more separate portals—one for URL reputation, another for SPF/DKIM header forensics, a third for IP geolocation, a fourth for TLS/HTTP header grading, and a fifth for password breach checks. Context is lost at every hop.',
          'Black-Box Verdicts Without Educational Value: Reputation-only scanners often return a binary "Clean" or "Malicious" badge without explaining why a URL is deceptive (such as Levenshtein typosquatting, high Shannon entropy, or embedded "@" credentials). Users fail to build lasting threat-recognition intuition.',
          'Privacy Exposure on Third-Party Servers: Many online password strength meters and file scanners upload user inputs directly to remote servers, creating unacceptable risks of credential leakage or exposure of confidential personal documents.',
          'Insecure Server-Side Fetching (SSRF Risk): Naive web-based website checkers directly fetch user-supplied URLs from their backend server without validating resolved DNS records, exposing internal RFC 1918 networks and cloud metadata endpoints (169.254.169.254) to Server-Side Request Forgery.',
        ],
      },
      { type: 'h2', text: 'Motivation for a Privacy-First Unified Platform' },
      {
        type: 'p',
        text: 'CyberShield AI was conceived to solve all four challenges simultaneously. By executing lexical URL scoring, password entropy modeling, social-engineering text analysis, RFC 5322 email header parsing, QR canvas decoding, and Web Crypto SHA-256 / magic-byte binary inspection entirely within the client browser, the platform achieves near-zero latency (<5 ms) while guaranteeing that sensitive user passwords and private files never touch a remote server.',
      },
      {
        type: 'p',
        text: 'Where network visibility is genuinely required—such as inspecting live TLS certificate chains, auditing HTTP security headers, resolving DNS SPF/DMARC/PTR records, querying IP geolocation, or checking Have I Been Pwned breach ranges—CyberShield AI routes traffic through a purpose-built, SSRF-hardened Express.js backend enforcing strict k-anonymity, rate limiting, and RFC private-network denial.',
      },
      {
        type: 'callout',
        title: 'Formal Problem Statement',
        text: 'Design and implement a unified, privacy-preserving, full-stack web platform that combines deterministic multi-vector phishing and malware-hygiene detection, SSRF-hardened passive infrastructure auditing, owner-isolated cloud progress synchronization, and interactive cyber-awareness simulation across twelve cohesive modules.',
        tone: 'security',
      },
    ],
  },

  // PAGE 10: 1.3 OBJECTIVES, SCOPE & FIGURE 1
  {
    pageNumber: 10,
    kind: 'standard',
    runningHeader: 'Chapter 1: Introduction',
    blocks: [
      { type: 'h2', text: '1.3 Project Objectives & Key Contributions' },
      {
        type: 'p',
        text: 'The engineering objectives of CyberShield AI span detection fidelity, cryptographic privacy, backend security hardening, and measurable educational impact:',
      },
      {
        type: 'bullets',
        items: [
          'Objective 1 — Transparent Multi-Signal Detection: Implement explainable, weighted heuristic engines for URLs (14 rules), phishing messages (10 pattern families), RFC 5322 email headers (SPF/DKIM/DMARC + relay tracing), QR codes, and local files (magic-byte vs extension verification).',
          'Objective 2 — Zero-Knowledge Privacy Architecture: Guarantee 100% client-side computation for password strength and local file forensics, and implement the HIBP k-Anonymity protocol sending only 5-character SHA-1 hash prefixes with padding.',
          'Objective 3 — SSRF-Hardened Passive Auditing: Engineer Express API routes capable of inspecting live TLS certificates, 6 HTTP security headers, DNS SPF/DMARC records, and IPv4/IPv6 network intelligence while blocking all private, loopback, link-local, and cloud metadata destinations.',
          'Objective 4 — Owner-Isolated Cloud Sync & Interactive Training: Provide optional Google Sign-In backed by Firebase Firestore with ESLint-verified default-deny security rules to synchronize scan telemetry, quiz high scores, inbox simulator performance, and a 12-point cyber readiness audit.',
        ],
      },
      {
        type: 'figure',
        imagePath: FIG('fig01_website_landing.png'),
        caption: 'Figure 1: CyberShield AI Public Website Landing Page featuring the split-hero quick URL scanner, trust metrics strip, and direct entry points into the 12-module workspace.',
        maxHeightMm: 108,
      },
    ],
  },

  // PAGE 11: 1.4 PLATFORM OVERVIEW + FIGURE 2 + TABLE 1
  {
    pageNumber: 11,
    kind: 'standard',
    runningHeader: 'Chapter 1: Introduction',
    blocks: [
      { type: 'h2', text: '1.4 Platform Overview & 12-Module Functional Summary' },
      {
        type: 'p',
        text: 'CyberShield AI presents a dual-surface experience: an editorial public website landing page that lets first-time visitors immediately scan a URL or explore platform capabilities, and an integrated 12-module security workspace with cross-module deep-linking (for example, jumping from a suspicious link extracted inside a phishing SMS directly into the URL Scanner, or from an originating email relay IP directly into the IP Information Checker).',
      },
      {
        type: 'figure',
        imagePath: ASSET('cybershield_hero_desk_1796813674456.jpg'),
        caption: 'Figure 2: Bespoke CyberShield AI security operations workstation visual featured on the public website landing view.',
        maxHeightMm: 62,
      },
      {
        type: 'table',
        caption: 'Table 1: Functional Summary Matrix of All 12 CyberShield AI Security Modules',
        headers: ['#', 'Module Name', 'Execution Boundary', 'Core Technique / Capability'],
        colWidths: [7, 29, 22, 42],
        rows: [
          ['01', 'Intelligent URL Scanner', 'Client Browser', '14-rule lexical heuristics, Levenshtein, Punycode, entropy'],
          ['02', 'Password Security Analyzer', 'Client + HIBP Proxy', 'Shannon entropy, crack times, k-anonymity SHA-1 breach check'],
          ['03', 'Phishing Message Detector', 'Client Browser', 'Social-engineering regex spans, BEC/OTP rules, URL handoff'],
          ['04', 'Threat Intelligence Dashboard', 'Client + Firestore', 'KPI aggregation, category charts, cloud-synced scan history'],
          ['05', 'IP Information Checker', 'Express Backend', 'IPv4/IPv6 RFC classifier, PTR DNS, dual-provider geolocation'],
          ['06', 'Website Security Checker', 'Express Backend', 'SSRF-safe TLS cert check, 6 HTTP headers, DNS SPF/DMARC'],
          ['07', 'Cyber Awareness Training', 'Client + Firestore', 'Structured threat curriculum & 10-question mastery quiz'],
          ['08', 'Email Header Forensics', 'Client Browser', 'RFC 5322 unfolding, SPF/DKIM/DMARC & SMTP relay trace'],
          ['09', 'QR Code Quishing Scanner', 'Client Canvas', 'jsQR offline image decode, QR generator & URL scanner bridge'],
          ['10', 'File Hash & Hygiene Inspector', 'Client Web Crypto', 'SHA-256/SHA-1 digest, magic-byte forensics, RLO detection'],
          ['11', 'Phishing Inbox Simulator', 'Client + Firestore', 'Interactive 6-email triage drill with forensic explanations'],
          ['12', 'Cyber Readiness Scorecard', 'Client + Firestore', '12-item weighted defense audit synced with allowlist rules'],
        ],
      },
    ],
  },

  // PAGE 12: CHAPTER 2 - 2.1 LITERATURE SURVEY
  {
    pageNumber: 12,
    kind: 'standard',
    runningHeader: 'Chapter 2: Literature Survey',
    chapterTag: 'CHAPTER 2',
    title: 'Literature Survey & Comparative Analysis',
    blocks: [
      { type: 'h2', text: '2.1 Evolution of Phishing & Threat Detection Methodologies' },
      {
        type: 'p',
        text: 'Academic and industrial research on phishing detection over the past two decades has progressed through four distinct methodological generations, each carrying specific trade-offs between zero-day recall, latency, explainability, and user privacy:',
      },
      {
        type: 'bullets',
        items: [
          'Generation 1 — Static Blocklists (Google Safe Browsing, PhishTank, OpenPhish): Blocklists deliver very low false-positive rates for previously reported URLs, but exhibit a critical "zero-hour blind spot." Empirical studies show that the median lifespan of modern phishing campaigns is under 15 hours, meaning a substantial share of victims click before a URL reaches global blocklists.',
          'Generation 2 — Lexical & Structural Heuristic Analysis (Ma et al., Sahingoz et al.): Inspects URL syntax, subdomain depth, character entropy, IP-literal hosts, high-abuse TLDs, Punycode IDN markers, and edit distance against protected brand names. Lexical heuristics run in milliseconds without contacting the target server, eliminating zero-hour latency and preserving analyst privacy.',
          'Generation 3 — Supervised Machine Learning & Deep Learning Classifiers: Random Forests, Gradient Boosted Trees, and Transformer models achieve strong accuracy on benchmark corpora but often require heavy inference infrastructure, suffer from concept drift when attackers mutate templates, and produce opaque probability scores that do not teach users how to spot future scams.',
          'Generation 4 — Privacy-Preserving Hybrid Verification & Human-Layer Defense: Combines deterministic explainable heuristics with zero-knowledge cryptographic checks (such as Troy Hunt’s k-anonymity HIBP range model), passive protocol auditing (TLS/HSTS/CSP/SPF/DMARC), and interactive simulation training to harden both technical and human layers.',
        ],
      },
      {
        type: 'p',
        text: 'CyberShield AI adopts this fourth-generation hybrid paradigm. Every heuristic finding exposes its exact point weight, severity badge, and plain-language remediation advice, turning each security check into an immediate micro-learning moment while eliminating server-side exposure of private passwords and files.',
      },
      {
        type: 'callout',
        title: 'Key Takeaway from Literature',
        text: 'Explainable lexical and forensic heuristics—paired with passive DNS/TLS verification and interactive phishing drills—provide the strongest balance of zero-hour responsiveness, educational clarity, and zero-cost client-side scalability for academic and consumer platforms.',
        tone: 'info',
      },
    ],
  },

  // PAGE 13: 2.2 COMPARATIVE EVALUATION + TABLE 2
  {
    pageNumber: 13,
    kind: 'standard',
    runningHeader: 'Chapter 2: Literature Survey',
    blocks: [
      { type: 'h2', text: '2.2 Comparative Evaluation of Existing Security Platforms' },
      {
        type: 'p',
        text: 'To position CyberShield AI accurately within the cybersecurity ecosystem, we benchmarked five widely adopted public tools—VirusTotal, PhishTank, Have I Been Pwned (HIBP), Qualys SSL Labs, and MXToolbox—against CyberShield AI across nine architectural and user-experience dimensions.',
      },
      {
        type: 'table',
        caption: 'Table 2: Comparative Feature Matrix — Existing Point Tools vs CyberShield AI',
        headers: ['Capability / Criterion', 'VirusTotal', 'PhishTank', 'HIBP', 'SSL Labs', 'MXToolbox', 'CyberShield AI'],
        colWidths: [28, 12, 12, 10, 11, 13, 14],
        rows: [
          ['Zero-Hour Lexical URL Heuristics', 'Partial', 'No', 'No', 'No', 'No', 'Yes (14 rules)'],
          ['Local Password Entropy + HIBP', 'No', 'No', 'Breach Only', 'No', 'No', 'Yes (Both)'],
          ['SMS / Email Phishing Lure NLP', 'No', 'No', 'No', 'No', 'No', 'Yes (Spans)'],
          ['RFC 5322 Email Header Forensics', 'No', 'No', 'No', 'No', 'Yes', 'Yes (+Hops)'],
          ['Live TLS + 6 HTTP Security Headers', 'No', 'No', 'No', 'TLS Only', 'No', 'Yes (A+..F)'],
          ['QR Quishing Offline Decoder', 'No', 'No', 'No', 'No', 'No', 'Yes (jsQR)'],
          ['Local File Magic-Byte & Hash Check', 'Uploads File', 'No', 'No', 'No', 'No', 'Yes (Local)'],
          ['Interactive Phishing Training Lab', 'No', 'No', 'No', 'No', 'No', 'Yes (3 Labs)'],
          ['Unified Cross-Module Triage & Sync', 'No', 'No', 'No', 'No', 'Partial', 'Yes (12 Mods)'],
        ],
      },
      {
        type: 'p',
        text: 'As Table 2 demonstrates, specialized point utilities excel deeply in one narrow domain—such as VirusTotal’s multi-engine antivirus aggregation or SSL Labs’ exhaustive cipher-suite enumeration—but none unify multi-channel phishing defense, privacy-preserving local file/password hygiene, passive web/IP/email auditing, and interactive user training in a single cohesive interface.',
      },
      {
        type: 'p',
        text: 'Critically, uploading a private corporate contract or banking PDF to a public malware aggregator can inadvertently leak confidential data to paid threat-intelligence feeds. CyberShield AI’s Module 10 computes SHA-256 and SHA-1 checksums plus binary magic-byte signatures completely offline in the browser, enabling analysts to verify file integrity or look up only the hash without ever transmitting file contents.',
      },
    ],
  },

  // PAGE 14: 2.3 SECURITY STANDARDS & RFC FOUNDATIONS
  {
    pageNumber: 14,
    kind: 'standard',
    runningHeader: 'Chapter 2: Literature Survey',
    blocks: [
      { type: 'h2', text: '2.3 Security Standards, Cryptographic Protocols & RFC Foundations' },
      {
        type: 'p',
        text: 'Every analytical rule and server-side defense mechanism inside CyberShield AI is anchored directly to authoritative internet standards and security frameworks:',
      },
      {
        type: 'bullets',
        items: [
          'NIST SP 800-63B (Digital Identity Guidelines): Recommends favoring passphrase length over arbitrary character composition rules and mandates screening passwords against known compromised credential corpuses—implemented directly via Module 02’s entropy model, passphrase generator, and HIBP breach integration.',
          'OWASP ASVS & OWASP Secure Headers Project: Defines defensive HTTP response headers (Strict-Transport-Security, Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) audited and weighted inside Module 06.',
          'OWASP SSRF Prevention Cheat Sheet: Prescribes strict URL scheme allowlists, post-DNS-resolution IP validation, private-range denial, and redirect re-verification—implemented end-to-end in server.ts.',
          'IETF RFC 5322 (Internet Message Format): Governs header folding/unfolding, From, Reply-To, Return-Path, Message-ID, and chronologically ordered Received relay headers parsed by Module 08.',
          'IETF RFC 7208 (SPF), RFC 6376 (DKIM) & RFC 7489 (DMARC): Establish DNS-based sender authorization, cryptographic header/body signing, and domain alignment policies verified in both Module 06 (live DNS TXT queries) and Module 08 (Authentication-Results forensics).',
          'IETF RFC 1918, RFC 1122, RFC 3927, RFC 4193, RFC 4291, RFC 5737, RFC 6598 & RFC 6890: Define private IPv4/IPv6 ranges, loopback, link-local/cloud metadata, CGNAT, documentation blocks, and multicast space enforced inside classifyIpAddress() in server.ts.',
          'W3C Web Cryptography API (SubtleCrypto): Provides hardware-accelerated, side-channel-resistant SHA-1 and SHA-256 digest computation plus CSPRNG (crypto.getRandomValues) directly in the browser without external cryptographic libraries.',
        ],
      },
      {
        type: 'callout',
        title: 'Standards Compliance Benefit',
        text: 'Anchoring heuristics and validation rules to formal RFCs and OWASP/NIST baselines ensures reproducible verdicts, straightforward academic verification, and clear justification during security code audits.',
        tone: 'security',
      },
    ],
  },

  // PAGE 15: CHAPTER 3 - 3.1 FUNCTIONAL REQUIREMENTS
  {
    pageNumber: 15,
    kind: 'standard',
    runningHeader: 'Chapter 3: System Analysis & Requirements',
    chapterTag: 'CHAPTER 3',
    title: 'System Analysis & Requirements Specification',
    blocks: [
      { type: 'h2', text: '3.1 Functional Requirements Specification (FR-01 to FR-15)' },
      {
        type: 'p',
        text: 'Functional requirements were elicited by decomposing real-world phishing and cyber-hygiene workflows into discrete, verifiable capabilities across the public website, twelve workspace modules, Express API, and Firebase persistence tier.',
      },
      {
        type: 'table',
        caption: 'Table 3: Complete Functional Requirements Matrix',
        headers: ['Req ID', 'Module / Area', 'Requirement Specification', 'Priority'],
        colWidths: [11, 22, 55, 12],
        rows: [
          ['FR-01', 'Public Website', 'Render landing view with quick URL scan bar and links to all 12 modules.', 'High'],
          ['FR-02', 'URL Scanner', 'Evaluate 14 lexical/structural phishing heuristics and return a 0–100 score.', 'High'],
          ['FR-03', 'Password Audit', 'Compute local entropy, 3 crack-time tiers, and 4-word CSPRNG passphrases.', 'High'],
          ['FR-04', 'HIBP Breach', 'Check password exposure via 5-char SHA-1 prefix k-anonymity proxy.', 'High'],
          ['FR-05', 'Phishing NLP', 'Highlight social-engineering spans and auto-scan embedded message URLs.', 'High'],
          ['FR-06', 'Dashboard', 'Aggregate session/cloud scan metrics, category charts, and quick scenarios.', 'High'],
          ['FR-07', 'IP Checker', 'Classify IPv4/IPv6 RFC scopes, resolve PTR records, and fetch geolocation.', 'Medium'],
          ['FR-08', 'Website Audit', 'Inspect live TLS certificates, 6 HTTP security headers, and DNS SPF/DMARC.', 'High'],
          ['FR-09', 'Training Lab', 'Deliver awareness curriculum and a 10-question scored certification quiz.', 'Medium'],
          ['FR-10', 'Email Forensics', 'Unfold RFC 5322 headers, verify SPF/DKIM/DMARC, and trace SMTP hops.', 'High'],
          ['FR-11', 'QR Scanner', 'Decode uploaded QR images locally via Canvas/jsQR and link to URL Scanner.', 'Medium'],
          ['FR-12', 'File Inspector', 'Compute local SHA-256/SHA-1, check magic bytes, double extensions & RLO.', 'High'],
          ['FR-13', 'Inbox Simulator', 'Present realistic phishing vs legitimate emails with immediate triage feedback.', 'Medium'],
          ['FR-14', 'Readiness Audit', 'Provide 12-item weighted security checklist with score calculation and reset.', 'Medium'],
          ['FR-15', 'Cloud Sync', 'Support optional Google Sign-In syncing profiles and immutable scan logs.', 'High'],
        ],
      },
    ],
  },

  // PAGE 16: 3.2 NON-FUNCTIONAL, HARDWARE & SOFTWARE REQUIREMENTS
  {
    pageNumber: 16,
    kind: 'standard',
    runningHeader: 'Chapter 3: System Analysis & Requirements',
    blocks: [
      { type: 'h2', text: '3.2 Non-Functional Requirements Specification' },
      {
        type: 'table',
        caption: 'Table 4: Non-Functional Quality Attributes & Measurable Targets',
        headers: ['Category', 'Quality Attribute', 'Target Specification & Verification Metric'],
        colWidths: [18, 24, 58],
        rows: [
          ['Performance', 'Client Analysis Latency', 'All local heuristic modules complete in < 20 ms (target < 5 ms).'],
          ['Performance', 'Passive Server Turnaround', 'TLS/Header/IP endpoints respond within 6,000 ms hard AbortController cap.'],
          ['Security', 'SSRF Prevention', '100% rejection of RFC 1918, loopback, link-local, metadata, and >3 hops.'],
          ['Security', 'Rate Limiting', '40 requests / 60 seconds sliding bucket per client IP on all /api/* routes.'],
          ['Privacy', 'Zero-Knowledge Boundary', 'Plaintext passwords and raw files never transmitted over network or stored.'],
          ['Access Control', 'Firestore RBAC', 'Default-deny catch-all; strict email_verified + uid == userId isolation.'],
          ['Reliability', 'Graceful Degradation', 'Dual geolocation fallback (ipwho.is -> ipapi.co); guest localStorage mode.'],
          ['Usability', 'Responsive & Theming', 'Full desktop/tablet/mobile support with persisted Dark & Light themes.'],
        ],
      },
      { type: 'h2', text: '3.3 Hardware & Software Environment Requirements' },
      {
        type: 'table',
        caption: 'Table 5: Development, Server Runtime & Client Browser Specifications',
        headers: ['Tier', 'Component', 'Minimum Requirement', 'Recommended / Production'],
        colWidths: [16, 24, 28, 32],
        rows: [
          ['Client', 'Web Browser', 'Chrome 110+, Edge 110+, Firefox 115+', 'Latest Chromium/Safari with Web Crypto'],
          ['Client', 'Hardware', 'Dual-core CPU, 2 GB RAM, 360px+ screen', 'Quad-core CPU, 4+ GB RAM, 1280px+'],
          ['Server', 'Runtime', 'Node.js 20+ LTS, 512 MB RAM', 'Node.js 22 LTS, 1 GB RAM, Linux x64'],
          ['Server', 'Framework', 'Express 4.21, Vite 8.3, TypeScript 5+', 'tsx / compiled Node ESM on Port 3000'],
          ['Cloud', 'Database & Auth', 'Firebase Auth + Firestore Spark/Blaze', 'Named Firestore DB + deployed rules'],
        ],
      },
    ],
  },

  // PAGE 17: 3.4 THREAT MODEL & TRUST BOUNDARIES
  {
    pageNumber: 17,
    kind: 'standard',
    runningHeader: 'Chapter 3: System Analysis & Requirements',
    blocks: [
      { type: 'h2', text: '3.4 Threat Model & Trust Boundary Architecture' },
      {
        type: 'p',
        text: 'Because CyberShield AI is itself a cybersecurity platform that accepts untrusted, actively malicious inputs (phishing URLs, forged email headers, suspect binary files, and attacker-controlled domain names), rigorous threat modeling using the STRIDE framework was executed prior to implementation.',
      },
      {
        type: 'bullets',
        items: [
          'Trust Boundary 1 — Browser Local Sandbox: Plaintext passwords (Module 02), local binary files up to 50 MB (Module 10), QR image pixel buffers (Module 09), and raw email headers (Module 08) are processed strictly inside browser RAM. No file bytes or plaintext secrets ever cross the network boundary. All user strings rendered into React JSX are automatically HTML-escaped, neutralizing Stored and Reflected Cross-Site Scripting (XSS).',
          'Trust Boundary 2 — Express.js API Perimeter: Accepts only strictly validated JSON payloads capped at 16 KB (express.json({ limit: "16kb" })) and 5-character hexadecimal SHA-1 prefixes matching /^[0-9A-F]{5}$/. Prevents Denial of Service via per-IP sliding-window rate limiting and 6-second fetch abort timers.',
          'Trust Boundary 3 — Outbound Network Inspection Boundary: Treats every user-supplied URL or IP as potentially adversarial. Before opening any TLS socket or HTTP HEAD/GET request, server.ts validates URL syntax, rejects embedded credentials, blocks internal hostnames, resolves all DNS A/AAAA records, verifies every resolved IP is globally routable, and repeats the entire check across every HTTP 3xx redirect hop (maximum 3 hops).',
          'Trust Boundary 4 — Cloud Firestore Data Boundary: Enforces server-side authentication and schema validation directly inside firestore.rules. Unauthenticated callers receive immediate permission denial; authenticated callers with unverified emails are blocked; cross-tenant document reads and /users collection enumeration are categorically denied; and scan logs are strictly append-only (allow update: if false) with server-verified timestamps (request.time).',
        ],
      },
      {
        type: 'callout',
        title: 'STRIDE Mitigation Summary',
        text: 'Spoofing -> Verified Google OAuth JWTs; Tampering -> Immutable scanLogs + request.time; Repudiation -> Timestamped audit trails; Information Disclosure -> Local-only passwords/files + k-anonymity + SSRF IP filter; DoS -> 40 req/min rate limiter + 50 MB file cap + 6s timeouts; Elevation of Privilege -> Owner-only Firestore rules + strict checklist allowlist.',
        tone: 'security',
      },
    ],
  },

  // PAGE 18: CHAPTER 4 - 4.1 THREE-TIER ARCHITECTURE + FIGURE 3
  {
    pageNumber: 18,
    kind: 'standard',
    runningHeader: 'Chapter 4: System Architecture & High-Level Design',
    chapterTag: 'CHAPTER 4',
    title: 'System Architecture & High-Level Design',
    blocks: [
      { type: 'h2', text: '4.1 Three-Tier Full-Stack Application Architecture' },
      {
        type: 'p',
        text: 'CyberShield AI employs a clean, decoupled three-tier architecture engineered for low-latency interactivity, strict privacy isolation, and single-command full-stack deployment. In development mode, Express mounts Vite’s middleware directly on Port 3000; in production mode, Express serves the pre-compiled static bundle from /dist alongside all /api/* routes from a single Node.js process.',
      },
      {
        type: 'figure',
        imagePath: FIG('fig03_system_architecture.png'),
        caption: 'Figure 3: Three-Tier Full-Stack System Architecture illustrating Tier 1 (React 19 Client SPA & Local Engines), Tier 2 (SSRF-Hardened Express Backend), and Tier 3 (Passive External APIs & Firebase Cloud Platform).',
        maxHeightMm: 112,
      },
      {
        type: 'p',
        text: 'Separating pure computation engines (src/engines/*.ts) from React presentation components (src/components/*.tsx) allows deterministic unit testing, cross-module reuse (for example, Message Detector and QR Scanner both invoke analyzeUrl() directly), and instant client feedback without round-trip server delays.',
      },
    ],
  },

  // PAGE 19: 4.2 FRONTEND ARCHITECTURE + FIGURE 4
  {
    pageNumber: 19,
    kind: 'standard',
    runningHeader: 'Chapter 4: System Architecture & High-Level Design',
    blocks: [
      { type: 'h2', text: '4.2 Frontend SPA Architecture & Cross-Module Deep Linking' },
      {
        type: 'p',
        text: 'The client application is built with React 19, TypeScript, and Tailwind CSS v4. Root state in src/App.tsx manages dual view modes—the public WebsiteHomeView landing page and the 12-module security suite—alongside persisted Dark/Light theming, responsive mobile drawer navigation, and four cross-module deep-link handoff callbacks (jumpToUrlScanner, jumpToPhishingDetector, jumpToWebsiteChecker, and jumpToIpChecker).',
      },
      {
        type: 'bullets',
        items: [
          'Unified Visual Grammar: All modules share a reusable RiskGauge SVG component, consistent severity tokens (emerald Safe, sky Low, amber Suspicious, crimson High Risk), tabular monospace metrics, and one-click HTML audit report downloads (src/utils/reportExport.ts).',
          'Resilient State Hydration (useCloudSync.ts): Seamlessly operates in guest mode using schema-validated localStorage caches and automatically merges progress with Cloud Firestore upon Google Sign-In.',
          'Fault Isolation (ErrorBoundary.tsx): Wraps the application tree to catch unexpected runtime exceptions gracefully without blanking the viewport.',
        ],
      },
      {
        type: 'figure',
        imagePath: FIG('fig02_website_tools_grid.png'),
        caption: 'Figure 4: CyberShield AI Public Website 12-Module Security Suite Catalog enabling one-click navigation into Core Scanners, Passive Intelligence tools, and Cyber Awareness labs.',
        maxHeightMm: 108,
      },
    ],
  },

  // PAGE 20: 4.3 BACKEND API & SSRF PIPELINE + FIGURE 5 + TABLE 6
  {
    pageNumber: 20,
    kind: 'standard',
    runningHeader: 'Chapter 4: System Architecture & High-Level Design',
    blocks: [
      { type: 'h2', text: '4.3 Express REST API & SSRF-Hardened Inspection Pipeline' },
      {
        type: 'p',
        text: 'The backend server (server.ts, 913 lines of strict TypeScript) exposes four lightweight, stateless REST endpoints behind a shared per-IP rate limiter (40 requests per 60-second window) and a 16 KB JSON body limit. Every outbound network probe uses Node’s native dns/promises, net, tls, and Fetch AbortController APIs.',
      },
      {
        type: 'figure',
        imagePath: FIG('fig04_ssrf_pipeline.png'),
        caption: 'Figure 5: Six-Stage SSRF-Protected Inspection Pipeline executed on every /api/website-check request before issuing TLS or HTTP probes.',
        maxHeightMm: 86,
      },
      {
        type: 'table',
        caption: 'Table 6: Backend REST API Endpoint Specification (server.ts)',
        headers: ['Method & Route', 'Input Validation', 'Outbound / Native Operation', 'Security Controls'],
        colWidths: [25, 24, 27, 24],
        rows: [
          ['GET /api/health', 'None', 'Returns { ok: true } JSON status', 'Rate limit (40/min)'],
          ['GET /api/hibp-range/:prefix', '/^[0-9A-F]{5}$/ strict regex', 'Proxies api.pwnedpasswords.com', 'Add-Padding: true, 6s cap'],
          ['POST /api/ip-check', 'net.isIP() IPv4/IPv6 or "self"', 'RFC scope + PTR + ipwho.is/ipapi.co', 'Local classify for private IPs'],
          ['POST /api/website-check', 'HTTP/HTTPS, <=2048 chars', 'tls.connect + HEAD/GET + SPF/DMARC', 'Full SSRF guard + 3 hop cap'],
        ],
      },
    ],
  },

  // PAGE 21: 4.4 CLOUD PERSISTENCE & SECURITY RULES + FIGURE 6
  {
    pageNumber: 21,
    kind: 'standard',
    runningHeader: 'Chapter 4: System Architecture & High-Level Design',
    blocks: [
      { type: 'h2', text: '4.4 Cloud Persistence & Owner-Only Security Rules Architecture' },
      {
        type: 'p',
        text: 'CyberShield AI integrates Firebase Authentication (Google Sign-In) and a dedicated Cloud Firestore database instance (ai-studio-cybershieldai-01f3af48-9e6a-4169-b796-d832d12f6394) to synchronize user training achievements, personal cyber readiness checklists, and anonymized scan activity logs across devices.',
      },
      {
        type: 'p',
        text: 'To handle restricted corporate proxies and iframe environments cleanly without runtime Script Errors, src/lib/firebase.ts configures initializeFirestore() with experimentalAutoDetectLongPolling: true and initializeAuth() with browserLocalPersistence falling back gracefully to inMemoryPersistence.',
      },
      {
        type: 'figure',
        imagePath: FIG('fig13_firestore_security_erd.png'),
        caption: 'Figure 6: Firebase Cloud Firestore Entity-Relationship Diagram (ERD) and Owner-Only Security Rules Invariants enforced in firestore.rules.',
        maxHeightMm: 98,
      },
      {
        type: 'p',
        text: 'Crucially, scan history queries avoid requiring custom composite indexes by querying the user’s scoped subcollection directly and sorting fetched scanLog documents chronologically in client memory—eliminating Firestore FAILED_PRECONDITION index failures in fresh deployments.',
      },
    ],
  },

  // PAGE 22: 4.5 DATABASE SCHEMA SPECIFICATION + TABLES 7 & 8
  {
    pageNumber: 22,
    kind: 'standard',
    runningHeader: 'Chapter 4: System Architecture & High-Level Design',
    blocks: [
      { type: 'h2', text: '4.5 Firestore Data Blueprint & Schema Validation Rules' },
      {
        type: 'p',
        text: 'Both Firestore collections are formally defined in firebase-blueprint.json and enforced symmetrically at write time inside firestore.rules using strict key allowlists (hasAll + hasOnly), regex ID bounds, integer range assertions, enum checks, and server-side timestamp equality (request.time).',
      },
      {
        type: 'table',
        caption: 'Table 7: UserProfile Document Schema — /users/{userId}',
        headers: ['Field Name', 'Type', 'Constraint / Rule Validation', 'Mutability'],
        colWidths: [24, 15, 43, 18],
        rows: [
          ['uid', 'string', '1..128 chars, /^[a-zA-Z0-9_-]+$/, == auth.uid', 'Immutable'],
          ['displayName', 'string', '1..100 chars, non-empty string', 'Updatable'],
          ['quizBestScore', 'integer', '0 <= value <= 10 (Module 07 best score)', 'Updatable'],
          ['inboxBestScore', 'integer', '0 <= value <= 100 (Module 11 best %)', 'Updatable'],
          ['completedChecklistIds', 'list<string>', 'Max 20 items, strictly within 12 allowlisted IDs', 'Updatable'],
          ['createdAt', 'timestamp', 'Must equal request.time on create', 'Immutable'],
          ['updatedAt', 'timestamp', 'Must equal request.time on create & update', 'Server time'],
        ],
      },
      {
        type: 'table',
        caption: 'Table 8: ScanLog Subcollection Schema — /users/{userId}/scanLogs/{scanId}',
        headers: ['Field Name', 'Type', 'Constraint / Rule Validation', 'Purpose'],
        colWidths: [20, 15, 43, 22],
        rows: [
          ['ownerId', 'string', '1..128 chars, == request.auth.uid == userId', 'Tenant isolation'],
          ['module', 'enum', 'One of 7 permitted scanner module labels', 'Category filter'],
          ['target', 'string', '1..180 chars (sanitized host/label, no secrets)', 'Audit reference'],
          ['riskLevel', 'enum', 'safe | low | suspicious | high', 'Severity badge'],
          ['score', 'integer', '0 <= value <= 100', 'Metric & chart'],
          ['createdAt', 'timestamp', 'Must equal request.time; updates disabled', 'Immutable log'],
        ],
      },
      {
        type: 'callout',
        title: 'Strict Privacy Exclusion Policy',
        text: 'Notice that Module 02 (Password Security Analyzer) is intentionally excluded from the ScanLog module enum in firestore.rules. Even if client code were modified, Firestore rules refuse to store any password-related scan record.',
        tone: 'security',
      },
    ],
  },

  // PAGE 23: CHAPTER 5 - 5.1 MODULE 01 URL SCANNER
  {
    pageNumber: 23,
    kind: 'standard',
    runningHeader: 'Chapter 5: Core Security Modules (01–06)',
    chapterTag: 'CHAPTER 5',
    title: 'Detailed Module Design & Core Algorithms (01–06)',
    blocks: [
      { type: 'h2', text: '5.1 Module 01: Intelligent URL Scanner (urlAnalyzer.ts)' },
      {
        type: 'p',
        text: 'The Intelligent URL Scanner executes a deterministic, 14-rule lexical and structural inspection pipeline entirely in the browser in under 5 milliseconds. Unlike blocklist-only tools, it identifies newly registered zero-hour phishing links by quantifying domain structure, visual deception, brand impersonation, and lexical randomness.',
      },
      { type: 'h3', text: 'Core Mathematical Foundations' },
      {
        type: 'bullets',
        items: [
          'Shannon Lexical Entropy H(X): Computed over hostname + pathname as H = -sum(p_i * log2(p_i)). Legitimate human-readable URLs typically exhibit entropy between 2.8 and 3.9 bits/char, whereas obfuscated tokens and Domain Generation Algorithm (DGA) phishing URLs exceed the 4.25 bits/char warning threshold.',
          'Levenshtein Edit Distance d(a, b): Dynamic programming matrix computing minimum single-character insertions, deletions, or substitutions between the normalized second-level domain (SLD) and 25 protected global brands (PayPal, Microsoft, Google, Apple, Amazon, Chase, HDFC, ICICI, SBI, GitHub, Stripe, Coinbase, etc.). Domains within edit distance 1 (for 5–6 char brands) or 1–2 (for >=7 char brands) trigger a +32 point typosquatting alert.',
          'Homoglyph Normalization: Before brand comparison, lookalike substitutions are folded via normalizeHomoglyphs(): 0->o, 1->l, 3->e, 5->s, 4->a, rn->m, and vv->w. Consequently, domains like "paypa1-secure.com" or "rnicrosoft-auth.xyz" are immediately caught as brand impersonation (+34 pts).',
          'URL Structural Decomposition: Extracts protocol, hostname, TLD, registrable domain, subdomain depth, query parameter count, digit ratio, raw IPv4/IPv6/hex/decimal host encoding, and Internationalized Domain Name Punycode prefixes ("xn--").',
        ],
      },
      {
        type: 'callout',
        title: 'Verdict Classification Thresholds',
        text: 'Cumulative points are clamped to [0, 100]: 0–19 = Safe (Low Risk — No Phishing Patterns Found); 20–44 = Low Risk (Minor Indicators); 45–69 = Suspicious (Exercise Caution); 70–100 = High Risk (Likely Phishing).',
        tone: 'metric',
      },
    ],
  },

  // PAGE 24: 5.1 URL SCANNER TABLE 9 & FIGURE 7
  {
    pageNumber: 24,
    kind: 'standard',
    runningHeader: 'Chapter 5: Core Security Modules (01–06)',
    blocks: [
      {
        type: 'table',
        caption: 'Table 9: Exact 14-Rule Heuristic Scoring Matrix in urlAnalyzer.ts',
        headers: ['#', 'Heuristic Rule', 'Trigger Condition', 'Severity', 'Weight'],
        colWidths: [6, 26, 44, 13, 11],
        rows: [
          ['01', 'Unsafe / HTTP Scheme', 'Non-HTTP(S) scheme (+45) or plain HTTP (+18)', 'Danger/Warn', '+45/+18'],
          ['02', 'Embedded "@" Trick', 'Username/password or "@" symbol in URL', 'Danger', '+35'],
          ['03', 'Raw IP Address Host', 'IPv4, IPv6, hex (0x...), or 8–10 digit decimal IP', 'Danger', '+32'],
          ['04', 'Punycode Homograph', 'Hostname contains Internationalized "xn--" label', 'Danger', '+28'],
          ['05', 'URL Shortener Masking', 'Registrable domain in 13 known shortener hosts', 'Warning', '+20'],
          ['06', 'High-Abuse TLD', 'TLD in 27 high-abuse zones (.xyz, .tk, .click...)', 'Warning', '+18'],
          ['07', 'Excessive Subdomains', 'Subdomain nesting depth >= 3 levels', 'Warning', '+18'],
          ['08', 'Brand Impersonation', 'Protected brand in non-official host (+34) / typo (+32)', 'Danger', '+34/+32'],
          ['09', 'Phishing Keywords', '>=2 credential/urgency terms (login, verify, kyc...)', 'Warn/Danger', '+14/+22'],
          ['10', 'Hyphenated Deception', '>=2 hyphens inside primary SLD label', 'Warning', '+12'],
          ['11', 'Length & High Entropy', 'Length > 90 chars (+10) or entropy >= 4.25 (+12)', 'Warning', '+10/+12'],
          ['12', 'Open Redirect Param', 'Query contains http(s)://, redirect=, next=, url=', 'Warning', '+14'],
          ['13', 'Risky File Extension', 'Path ends in .exe, .apk, .ps1, .msi, .iso, .zip...', 'Danger', '+25'],
          ['14', 'Non-Standard Port', 'Explicit port other than 80 or 443', 'Warning', '+14'],
        ],
      },
      {
        type: 'figure',
        imagePath: FIG('fig05_url_scanner_ui.png'),
        caption: 'Figure 7: Module 01 (Intelligent URL Scanner) displaying a 96/100 High Risk verdict on a nested PayPal brand-impersonation phishing URL with structural telemetry and itemized findings.',
        maxHeightMm: 95,
      },
    ],
  },

  // PAGE 25: 5.1 URL STRUCTURAL ANATOMY & FIGURE 8
  {
    pageNumber: 25,
    kind: 'standard',
    runningHeader: 'Chapter 5: Core Security Modules (01–06)',
    blocks: [
      { type: 'h2', text: '5.1.2 URL Structural Anatomy & Deep-Link Workflow' },
      {
        type: 'p',
        text: 'One of the most frequent misconceptions among non-technical internet users is reading a URL from left to right rather than identifying the true registrable domain immediately preceding the first single slash. For example, in http://login.paypal.com.verify-account-2026.xyz/webscr, the authentic host controlling the server is verify-account-2026.xyz—while "login.paypal.com" is merely an attacker-controlled subdomain prefix.',
      },
      {
        type: 'p',
        text: 'Module 01 explicitly surfaces this structural breakdown in a dedicated 6-card telemetry grid (Protocol, TLD, Subdomain Count, Shannon Entropy, URL Length, and IP/Punycode status) and pairs every scan with a one-click "Audit Website TLS & Headers" button that deep-links directly into Module 06 (Website Security Checker) and an HTML Report Export button.',
      },
      {
        type: 'figure',
        imagePath: ASSET('cybershield_url_analysis_1796813674332.jpg'),
        caption: 'Figure 8: Visual conceptualization of URL structural anatomy, subdomain boundary isolation, and multi-signal threat telemetry featured on the CyberShield AI platform.',
        maxHeightMm: 96,
      },
      {
        type: 'callout',
        title: 'Protected Brand Coverage',
        text: 'urlAnalyzer.ts actively guards 25 high-target consumer, financial, logistics, and cloud brands (PayPal, Microsoft, Google, Apple, Amazon, Netflix, Meta, Instagram, WhatsApp, LinkedIn, GitHub, Chase, Bank of America, Wells Fargo, HDFC, ICICI, SBI, DHL, FedEx, USPS, Dropbox, Adobe, Stripe, Coinbase, and Binance) while strictly whitelisting their official apex and subdomain namespaces to prevent false positives.',
        tone: 'info',
      },
    ],
  },
];
