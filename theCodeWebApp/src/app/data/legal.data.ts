export interface LegalTable {
  headers: string[];
  rows: string[][];
}

export interface LegalSection {
  id: string;
  num: string;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
  table?: LegalTable;
}

export interface LegalDocumentConfig {
  kind: 'privacy' | 'terms';
  kicker: string;
  title: string;
  subtitle: string;
  badgeText: string;
  otherRoute: string;
  otherLabel: string;
  metrics: { value: string; label: string }[];
  sections: LegalSection[];
}

export const PRIVACY_DOC: LegalDocumentConfig = {
  kind: 'privacy',
  kicker: 'TRUST CENTER • PRIVACY GOVERNANCE',
  title: 'Privacy Policy',
  subtitle:
    'Transparent data stewardship governing our parent website, consumer applications across Production, In Process, and Working releases, and open client software engagements.',
  badgeText: 'Zero Third-Party Data Selling • Encryption in Transit & at Rest',
  otherRoute: '/terms',
  otherLabel: 'Read Terms of Service →',
  metrics: [
    { value: 'Dec 20, 2026', label: 'Effective Date' },
    { value: 'v2.4 Enterprise', label: 'Policy Version' },
    { value: 'Zero Brokerage', label: 'Ad / Data Sales' },
    { value: 'hello@thecode.in.net', label: 'Privacy Desk' }
  ],
  sections: [
    {
      id: 'privacy-overview',
      num: '01',
      title: 'Scope, Controller & Ecosystem Coverage',
      summary:
        'This policy covers all websites, web apps, Flutter mobile apps, and client portals built or operated by theCode.',
      paragraphs: [
        'theCode ("we", "our", "us") acts as the data controller for personal information collected through our flagship web portal (thecode.web.app), product web domains, Play Store mobile applications, and client onboarding channels.',
        'Whether you explore our portfolio (including Rummy Gang, ChantCounter, RavenChat, Salah Mobile, Shramik, Fast Fingers First, and QR Studio), test preview builds marked In Process or Working, or engage our engineers for a custom build, we process personal data strictly on documented lawful grounds.'
      ]
    },
    {
      id: 'privacy-collection',
      num: '02',
      title: 'Categories of Information We Collect',
      summary:
        'We follow strict data minimization—collecting only what you explicitly submit or what is required to serve secure application traffic.',
      paragraphs: [
        'Depending on how you interact with our products or studio team, we collect information across four well-defined categories:'
      ],
      table: {
        headers: ['Category', 'Data Elements', 'Source', 'Retention'],
        rows: [
          ['Client & Contact Inquiries', 'Name, work email, company name, requested stack, project brief', 'Contact Page submission', 'Up to 24 months or upon deletion request'],
          ['Product Account & App Data', 'App preferences, scoreboards, counts, user-initiated inputs', 'Individual app workflows', 'Active account lifetime'],
          ['UI & Preference Storage', 'Light/Dark appearance preference key (thecode-theme)', 'Local browser storage', 'Until browser cache cleared'],
          ['Network & Edge Security Logs', 'IP address, timestamp, HTTP status, browser user-agent', 'Firebase Hosting edge CDN', 'Rolling 30-day security window']
        ]
      }
    },
    {
      id: 'privacy-purpose',
      num: '03',
      title: 'How & Why We Use Information',
      summary:
        'We process data exclusively to operate applications reliably, fulfill client contracts, prevent abuse, and respond to direct inquiries.',
      paragraphs: [
        'theCode never monetizes user profiles, injects intrusive third-party ad brokers across client workspaces, or trains external advertising models on private client submissions.'
      ],
      bullets: [
        'Delivering & Maintaining Applications: Serving real-time synchronization, static asset delivery, session continuity, and responsive rendering across devices.',
        'Client Project Scoping: Reviewing preferred technology requirements (AWS, MongoDB, Supabase, Firebase, Angular, React, Spring Boot) to prepare architecture proposals.',
        'Security, Integrity & Fraud Prevention: Rate-limiting automated abuse, detecting anomalous payloads, and preserving auditability across cloud endpoints.',
        'Support & Product Notifications: Responding directly to user support messages sent to hello@thecode.in.net.'
      ]
    },
    {
      id: 'privacy-legal-bases',
      num: '04',
      title: 'Legal Bases for Processing (Global Standards)',
      summary:
        'Where regional privacy frameworks apply (including GDPR, UK GDPR, and Indian DPDP principles), every processing activity maps to a clear statutory basis.',
      paragraphs: [
        'We align our internal engineering standards with international privacy benchmarks so enterprise clients and end-users benefit from uniform protections:'
      ],
      bullets: [
        'Performance of a Contract: Processing project specs, staging credentials, and deliverables during active client engagements or application usage.',
        'Legitimate Interests: Protecting infrastructure stability, preventing DDoS or credential stuffing, and maintaining core error diagnostics.',
        'Consent: Explicit submission of project forms or optional push/calendar permissions inside individual mobile apps (revocable anytime via OS settings).',
        'Legal Obligation: Complying with verifiable court orders, statutory billing records, or regulatory obligations.'
      ]
    },
    {
      id: 'privacy-subprocessors',
      num: '05',
      title: 'Subprocessors & Cloud Infrastructure Partners',
      summary:
        'We rely on industry-leading cloud providers—AWS, Google Firebase, Supabase, and MongoDB—under strict security controls.',
      paragraphs: [
        'Our technical architecture leverages vetted enterprise cloud infrastructure rather than bespoke unmanaged servers:'
      ],
      table: {
        headers: ['Infrastructure Partner', 'Primary Role', 'Data Safeguards'],
        rows: [
          ['Google Firebase / GCP', 'Global CDN hosting, real-time sync, edge SSL', 'SOC 2 / ISO 27001 certified, TLS 1.3 edge'],
          ['Amazon Web Services (AWS)', 'Compute services, storage buckets, API workloads', 'VPC network isolation, KMS encryption at rest'],
          ['Supabase', 'Managed Postgres databases & row-level security', 'TLS encryption, strict RLS access policies'],
          ['MongoDB Atlas', 'Document persistence for web & billing portals', 'IP allowlisting, SCRAM auth & disk encryption']
        ]
      }
    },
    {
      id: 'privacy-cookies',
      num: '06',
      title: 'Cookies, Local Storage & Telemetry Controls',
      summary:
        'Our primary company site uses zero cross-site advertising cookies and stores only functional UI state locally on your device.',
      paragraphs: [
        'Unlike surveillance-heavy web portals, theCode does not deploy cross-site tracking pixels on its landing or legal pages. Your theme choice (Light or Dark mode) is stored locally under key "thecode-theme" in browser localStorage.',
        'You may inspect, restrict, or clear localStorage and cookies anytime through your browser developer tools or privacy settings without impacting your right to browse informational pages.'
      ]
    },
    {
      id: 'privacy-retention',
      num: '07',
      title: 'Data Retention & Automated Purging Lifecycle',
      summary:
        'We keep data only for as long as necessary to fulfill its documented purpose, after which it is securely deleted or anonymized.',
      paragraphs: [
        'Client engineering artifacts, inquiry records, and cloud telemetry follow structured retention schedules:'
      ],
      bullets: [
        'Unconverted Contact Inquiries: Purged or anonymized within 24 months unless ongoing communication remains active.',
        'Open Client Project Repositories: Handed over cleanly at project completion; staging access tokens are rotated and revoked immediately after final sign-off.',
        'Security & Hosting Logs: Automatically rotated on rolling 30-to-90-day windows at the infrastructure layer.'
      ]
    },
    {
      id: 'privacy-security',
      num: '08',
      title: 'Security Architecture & Access Governance',
      summary:
        'All traffic is encrypted in transit via HTTPS/TLS, and internal access follows least-privilege role-based controls.',
      paragraphs: [
        'Security is embedded into our codebase from day one across Angular frontends, Spring Boot microservices, Flutter mobile clients, and cloud storage:',
        'While no internet transmission can guarantee absolute immunity against zero-day threats, we continuously audit dependencies, enforce strict CORS/CSP posture, isolate production credentials, and respond promptly to verified vulnerability reports sent to hello@thecode.in.net.'
      ],
      bullets: [
        'End-to-end TLS 1.2/1.3 encryption across hosting edges and API gateways.',
        'JWT/OAuth2 short-lived token authentication with strict server-side validation.',
        'Zero hardcoded secret keys inside client deliverables or public frontend bundles.'
      ]
    },
    {
      id: 'privacy-rights',
      num: '09',
      title: 'Your Privacy Rights & International Transfers',
      summary:
        'You can request access, correction, export, or deletion of your personal data at any time regardless of your region.',
      paragraphs: [
        'Cross-border cloud replication may process operational metadata across regional edge nodes maintained by Google Cloud or AWS. Regardless of jurisdiction, you hold the following enforceable rights:'
      ],
      bullets: [
        'Right of Access & Portability: Obtain confirmation of whether we hold your personal data and request a structured machine-readable copy.',
        'Right to Rectification & Erasure: Request immediate correction of inaccurate records or permanent deletion ("right to be forgotten").',
        'Right to Object / Non-Discrimination: Object to non-essential communications without any penalty or degraded service access.'
      ]
    },
    {
      id: 'privacy-contact',
      num: '10',
      title: 'Children’s Privacy, Policy Changes & Contact',
      summary:
        'Our studio services target adults and businesses; reach our Privacy Desk anytime for formal requests or questions.',
      paragraphs: [
        'Our open client services and enterprise portals are not directed to children under 13 (or applicable local age of digital consent). If you believe a minor has submitted personal details without guardian authorization, contact us for expedited removal.',
        'Substantive revisions to this Privacy Policy will be published directly on this page with an updated version stamp and effective date. Direct all privacy inquiries to hello@thecode.in.net.'
      ]
    }
  ]
};

export const TERMS_DOC: LegalDocumentConfig = {
  kind: 'terms',
  kicker: 'TRUST CENTER • COMMERCIAL & PLATFORM TERMS',
  title: 'Terms of Service',
  subtitle:
    'Comprehensive usage rules, service-level expectations, open client engineering terms, and intellectual property protections governing theCode products and services.',
  badgeText: 'Transparent SLAs • Clear IP Handover • Enterprise Ready',
  otherRoute: '/privacy',
  otherLabel: 'Read Privacy Policy →',
  metrics: [
    { value: 'Dec 20, 2026', label: 'Effective Date' },
    { value: 'v2.4 Commercial', label: 'Terms Version' },
    { value: '100% Client IP', label: 'Custom Builds' },
    { value: 'hello@thecode.in.net', label: 'Legal Contact' }
  ],
  sections: [
    {
      id: 'terms-acceptance',
      num: '01',
      title: 'Acceptance of Terms & Eligibility',
      summary:
        'Using any theCode website, mobile application, or client engineering service constitutes your agreement to these binding Terms.',
      paragraphs: [
        'By browsing thecode.web.app, installing any mobile application published under our studio profile, or submitting a Statement of Work / project brief, you represent that you have the legal capacity (and, where acting for an organization, the authority) to bind yourself or your company to these Terms of Service.',
        'If you do not agree with any provision herein, please discontinue use of our digital properties immediately.'
      ]
    },
    {
      id: 'terms-lifecycle',
      num: '02',
      title: 'Application Lifecycle Tiers & Service Expectations',
      summary:
        'We categorize every portfolio application transparently into Production (Live), In Process, and Working builds with distinct expectations.',
      paragraphs: [
        'Because theCode operates both flagship live releases and active internal R&D software, service availability guarantees correspond directly to each application’s labeled lifecycle tier:'
      ],
      table: {
        headers: ['Lifecycle Tier', 'Status Badge', 'Support & Change Cadence'],
        rows: [
          ['Production', 'Live', 'Hosted on managed production infrastructure (Firebase/AWS) with active monitoring and stability focus.'],
          ['In Process', 'In Process', 'Custom-branded releases under active feature hardening, UX polish, and staging verification.'],
          ['Working', 'Working', 'Early-stage engineering builds & prototypes subject to schema updates, UI iterations, or downtime.']
        ]
      }
    },
    {
      id: 'terms-acceptable-use',
      num: '03',
      title: 'Permitted & Prohibited Conduct (Acceptable Use)',
      summary:
        'Use our platforms responsibly—automated attacks, credential abuse, illegal content, and reverse engineering are strictly prohibited.',
      paragraphs: [
        'To maintain a safe and fast experience for all users and client stakeholders, you agree NOT to engage in any of the following activities:'
      ],
      bullets: [
        'Probing, vulnerability scanning, penetration testing without written consent, or attempting to bypass authentication/rate limits.',
        'Deploying automated scrapers, bots, or synthetic traffic spikes that degrade shared hosting performance.',
        'Uploading malicious payloads, infringing copyrighted material, or impersonating theCode staff or partner businesses.',
        'Reselling or redistributing hosted demos or proprietary platform templates without explicit written licensing.'
      ]
    },
    {
      id: 'terms-client-projects',
      num: '04',
      title: 'Open Client Projects & Master Engineering Workflow',
      summary:
        'Client builds follow defined sprint milestones, weekly staging demos, written scope control, and transparent handover.',
      paragraphs: [
        'When engaging theCode for custom software engineering (across Angular, React, Flutter, Spring Boot, Node.js, AWS, MongoDB, Supabase, or Firebase), formal project execution is governed by both these Terms and the mutually approved Project Proposal or Statement of Work (SOW).',
        'Where an executed SOW specifies custom payment schedules, uptime SLAs, or delivery timelines, the written SOW controls for that specific engagement.'
      ],
      bullets: [
        'Weekly Demo Reviews: Functional previews are deployed to staging environments for stakeholder sign-off.',
        'Scope Revisions: Material feature additions outside the initial specification are estimated transparently prior to build.',
        'Documentation & Handover: Production builds include architecture notes, deployment configs, and environment setup guides.'
      ]
    },
    {
      id: 'terms-ip',
      num: '05',
      title: 'Intellectual Property & Open-Source Licensing',
      summary:
        'theCode retains ownership of its proprietary apps and brand assets; custom client deliverables transfer to the client upon full settlement.',
      paragraphs: [
        'All trademarks (including the theCode name and circular { } emblem), UI designs, copy, and source repositories for internal applications remain the exclusive intellectual property of theCode.',
        'For bespoke client contracts, upon receipt of full agreed compensation, all custom application source code created uniquely for the client transfers cleanly to the client, excluding pre-existing generic utility libraries, open-source frameworks (such as Angular, React, Flutter, or Spring Boot), and reusable developer tooling.'
      ]
    },
    {
      id: 'terms-cloud-billing',
      num: '06',
      title: 'Third-Party Cloud Infrastructure & Fees',
      summary:
        'External hosting, database usage, API quotas, and store developer accounts remain transparently in the client’s name or agreed billing arrangement.',
      paragraphs: [
        'Production applications commonly rely on external consumption-based infrastructure such as AWS EC2/S3/Lambda, MongoDB Atlas clusters, Firebase quotas, Supabase plans, or domain registrars.',
        'Unless explicitly bundled under a managed retainer, direct cloud usage fees, domain renewals, and third-party API subscriptions are billed directly to the client’s cloud accounts so the client retains uninterrupted operational control.'
      ]
    },
    {
      id: 'terms-confidentiality',
      num: '07',
      title: 'Confidentiality & Non-Disclosure Standards',
      summary:
        'All client pitch decks, business logic, API credentials, and private repositories are treated as strictly confidential.',
      paragraphs: [
        'Both parties agree to protect confidential business, financial, architectural, and technical information shared during scoping or active development using at least a reasonable standard of care.',
        'We do not publish proprietary client source code publicly or share internal schemas with unrelated third parties without prior written permission.'
      ]
    },
    {
      id: 'terms-warranties',
      num: '08',
      title: 'Disclaimers & Third-Party Service Dependencies',
      summary:
        'Public web properties and free utility apps are provided "as-is"; we are not liable for upstream cloud outages beyond our control.',
      paragraphs: [
        'TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, ALL PUBLIC WEBSITES, FREE APPLICATIONS, AND PRE-RELEASE BUILDS ARE PROVIDED ON AN "AS-IS" AND "AS-AVAILABLE" BASIS WITHOUT IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR UNINTERRUPTED AVAILABILITY.',
        'Links to external sites—such as Google Play Store profiles or live demonstration portals—are provided for convenience; upstream cloud provider outages or policy modifications remain governed by those respective providers.'
      ]
    },
    {
      id: 'terms-liability',
      num: '09',
      title: 'Limitation of Liability & Indemnification',
      summary:
        'To the extent permitted by law, neither party is liable for indirect/consequential damages, and total direct liability is capped proportionally.',
      paragraphs: [
        'To the fullest extent allowed by applicable law, theCode shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including lost profits, lost data, or business interruption arising out of use or inability to use public apps.',
        'For paid client engagements, aggregate direct liability arising under any claim shall not exceed the total engineering fees actually paid by the client for the specific deliverable during the three (3) months preceding the claim.'
      ]
    },
    {
      id: 'terms-governance',
      num: '10',
      title: 'Termination, Amendments & Official Legal Notices',
      summary:
        'We may update these Terms transparently as our services expand; send formal legal or compliance notices to hello@thecode.in.net.',
      paragraphs: [
        'We reserve the right to suspend access to any public service if a user violates Acceptable Use rules or poses a security threat to shared infrastructure.',
        'Updated versions of these Terms take effect when posted here with an updated effective date. Continued use constitutes acceptance of the revised Terms. Formal legal notices, compliance questions, or dispute inquiries may be directed to hello@thecode.in.net.'
      ]
    }
  ]
};
