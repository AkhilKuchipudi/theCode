export type ProjectKind = 'Mobile App' | 'Web App' | 'Website';
export type ProjectStage = 'Production' | 'In Process' | 'Working';

export interface ProjectEntry {
  id: string;
  name: string;
  kind: ProjectKind;
  stage: ProjectStage;
  isLive: boolean;
  featured: boolean;
  tagline: string;
  description: string;
  url: string;
  hasLiveUrl: boolean;
  stack: string[];
  icon: string;
}

export interface TechStrength {
  category: string;
  summary: string;
  items: string[];
}

export interface StageTab {
  id: string;
  label: string;
  eyebrow: string;
  headline: string;
  stack: string[];
  projectIds: string[];
}

export interface ServicePillar {
  title: string;
  tag: string;
  summary: string;
  deliverables: string[];
  stack: string[];
}

export interface ProcessStep {
  step: string;
  title: string;
  detail: string;
}

export interface CompanyPrinciple {
  title: string;
  detail: string;
}

export const TECH_STRENGTHS: TechStrength[] = [
  {
    category: 'Frontend',
    summary: 'Responsive single-page apps, portals, and design systems.',
    items: ['Angular', 'React', 'TypeScript', 'SCSS']
  },
  {
    category: 'Mobile',
    summary: 'Cross-platform Android and iOS builds from one codebase.',
    items: ['Flutter', 'Dart', 'Material 3', 'Offline Sync']
  },
  {
    category: 'Backend',
    summary: 'Clean microservices, REST APIs, auth, and billing engines.',
    items: ['Spring Boot', 'Java 21', 'Node.js', 'REST / JWT']
  },
  {
    category: 'Cloud & Data',
    summary: 'Managed databases, serverless functions, and production hosting.',
    items: ['AWS', 'MongoDB', 'Supabase', 'Firebase']
  }
];

/**
 * Priority-ordered portfolio:
 * 1. Top Priority Live Applications -> Production (isLive: true)
 * 2. Applications with custom brand icons -> In Process
 * 3. Remaining workspace applications -> Working
 */
export const PROJECTS: ProjectEntry[] = [
  // ==================== PRIORITY TOP: PRODUCTION & LIVE ====================
  {
    id: 'rummy-gang',
    name: 'Rummy Gang',
    kind: 'Web App',
    stage: 'Production',
    isLive: true,
    featured: true,
    tagline: 'Live multiplayer Rummy scoreboard & match tracker.',
    description: 'Real-time scoreboard, round history, and player management live across Web and Flutter.',
    url: 'https://rummygang.web.app/',
    hasLiveUrl: true,
    stack: ['Angular', 'Flutter', 'Firebase'],
    icon: '/assets/projects/rummygang.png'
  },
  {
    id: 'chant-counter',
    name: 'ChantCounter',
    kind: 'Mobile App',
    stage: 'Production',
    isLive: true,
    featured: true,
    tagline: 'Mindful mantra & streak counter live for daily practice.',
    description: 'Distraction-free daily chant counter and bead tally live across Flutter mobile and Angular web.',
    url: 'https://play.google.com/store/apps/dev?id=7833961910939109709',
    hasLiveUrl: true,
    stack: ['Flutter', 'Angular', 'Firebase'],
    icon: '/assets/projects/chantcounter.png'
  },
  {
    id: 'raven-chat',
    name: 'RavenChat',
    kind: 'Mobile App',
    stage: 'Production',
    isLive: true,
    featured: true,
    tagline: 'Real-time mobile chat & community messaging.',
    description: 'Fast Flutter messaging application live on Firebase real-time synchronization.',
    url: 'https://play.google.com/store/apps/dev?id=7833961910939109709',
    hasLiveUrl: true,
    stack: ['Flutter', 'Firebase'],
    icon: '/assets/projects/raven.png'
  },
  {
    id: 'salah-mobile',
    name: 'Salah Mobile',
    kind: 'Mobile App',
    stage: 'Production',
    isLive: true,
    featured: true,
    tagline: 'Masjid prayer timetables & Azan/Jamat reminders.',
    description: 'Flutter Material 3 mobile app live for nearby masjid discovery and accurate daily prayer schedules.',
    url: 'https://salah-a5b36.web.app/',
    hasLiveUrl: true,
    stack: ['Flutter', 'Firebase', 'Firestore'],
    icon: '/assets/projects/salah.png'
  },
  {
    id: 'shramik-mobile',
    name: 'Shramik',
    kind: 'Mobile App',
    stage: 'Production',
    isLive: true,
    featured: true,
    tagline: 'Workforce attendance & shift calendar app.',
    description: 'Live mobile workforce companion built in Flutter for calendar-driven attendance and verified check-ins.',
    url: 'https://play.google.com/store/apps/dev?id=7833961910939109709',
    hasLiveUrl: true,
    stack: ['Flutter', 'Dart', 'Firebase'],
    icon: '/assets/projects/shramik.svg'
  },
  {
    id: 'fast-fingers',
    name: 'Fast Fingers First',
    kind: 'Website',
    stage: 'Production',
    isLive: true,
    featured: true,
    tagline: 'Real-time WPM typing speed & accuracy trainer.',
    description: 'Live web application to test typing speed, track WPM accuracy, and practice touch typing.',
    url: 'https://fastfingersfirst.web.app/',
    hasLiveUrl: true,
    stack: ['Angular', 'Firebase'],
    icon: '/assets/projects/fastfingers.ico'
  },
  {
    id: 'qr-studio',
    name: 'QR Studio',
    kind: 'Web App',
    stage: 'Production',
    isLive: true,
    featured: true,
    tagline: 'Custom QR code generator & visual designer.',
    description: 'Live studio tool to create styled QR codes for links, menus, and cards with instant PNG/SVG export.',
    url: 'https://qrgeneratestudio.web.app/',
    hasLiveUrl: true,
    stack: ['Angular', 'Firebase'],
    icon: '/assets/projects/qrcode.ico'
  },

  // ==================== APPS WITH ICONS: IN PROCESS ====================
  {
    id: 'cvpilot',
    name: 'CVPilot',
    kind: 'Web App',
    stage: 'In Process',
    isLive: false,
    featured: false,
    tagline: 'AI resume builder & real-time ATS score checker.',
    description: 'Build ATS-friendly resumes with AI bullet optimization, match scoring, and instant PDF export.',
    url: 'https://cvp.web.app/',
    hasLiveUrl: true,
    stack: ['Angular', 'Supabase', 'Firebase'],
    icon: '/assets/projects/cvpilot.png'
  },
  {
    id: 'vantage',
    name: 'Vantage',
    kind: 'Web App',
    stage: 'In Process',
    isLive: false,
    featured: false,
    tagline: 'Restaurant POS, live inventory & ordering system.',
    description: 'End-to-end restaurant management platform covering POS billing, inventory tracking, and staff workflows.',
    url: 'https://vantageco.web.app',
    hasLiveUrl: true,
    stack: ['Angular', 'Firebase', 'Cloud Functions'],
    icon: '/assets/projects/vantage.ico'
  },
  {
    id: 'my-family-tree',
    name: 'MyFamilyTree',
    kind: 'Website',
    stage: 'In Process',
    isLive: false,
    featured: false,
    tagline: 'Interactive family lineage & heritage platform.',
    description: 'Explore, build, and privately share family trees and ancestry milestones online.',
    url: 'https://myfamilytree.app/',
    hasLiveUrl: true,
    stack: ['Angular', 'Firebase'],
    icon: '/assets/projects/myfamilytree.ico'
  },
  {
    id: 'neon-player',
    name: 'NeonPlayer',
    kind: 'Mobile App',
    stage: 'In Process',
    isLive: false,
    featured: false,
    tagline: 'Clean Flutter mobile video player.',
    description: 'Lightweight mobile video playback app with gesture controls and local folder browsing.',
    url: 'In Process: NeonPlayer',
    hasLiveUrl: false,
    stack: ['Flutter', 'Dart'],
    icon: '/assets/projects/neonplayer.png'
  },

  // ==================== REMAINING APPS: WORKING ====================
  {
    id: 'timeledger',
    name: 'TimeLedger',
    kind: 'Web App',
    stage: 'Working',
    isLive: false,
    featured: false,
    tagline: 'Smart time tracking & project billing ledger.',
    description: 'Track billable hours, project milestones, and financial clarity for teams.',
    url: 'https://timeledger.com/',
    hasLiveUrl: true,
    stack: ['Angular', 'Spring Boot'],
    icon: '/assets/projects/timeledger.ico'
  },
  {
    id: 'turf-now',
    name: 'turfNow',
    kind: 'Website',
    stage: 'Working',
    isLive: false,
    featured: false,
    tagline: 'Sports turf discovery & slot booking platform.',
    description: 'Venue discovery, live slot calendar, and instant ground booking platform in active build.',
    url: 'Working Build: turfNow',
    hasLiveUrl: false,
    stack: ['Angular', 'Node.js', 'MongoDB'],
    icon: '/assets/projects/turfnow.ico'
  },
  {
    id: 'super-tambola',
    name: 'SuperTambola',
    kind: 'Web App',
    stage: 'Working',
    isLive: false,
    featured: false,
    tagline: 'Animated Tambola / Housie board with auto-play.',
    description: 'Digital number caller with smooth host animations and multiplayer sync in active development.',
    url: 'Working Build: SuperTambola',
    hasLiveUrl: false,
    stack: ['Angular', 'Supabase'],
    icon: '/assets/projects/supertambola.ico'
  },
  {
    id: 'cric-score',
    name: 'CricScore',
    kind: 'Mobile App',
    stage: 'Working',
    isLive: false,
    featured: false,
    tagline: 'Live cricket match & ball-by-ball scorer.',
    description: 'Mobile scorer for local cricket matches tracking runs, wickets, and run rates.',
    url: 'Working Build: CricScore',
    hasLiveUrl: false,
    stack: ['Flutter'],
    icon: '/assets/projects/cricscore.png'
  },
  {
    id: 'ludo-app',
    name: 'Ludo',
    kind: 'Mobile App',
    stage: 'Working',
    isLive: false,
    featured: false,
    tagline: 'Cross-platform Flutter Ludo board game.',
    description: 'Classic multiplayer Ludo built in Flutter.',
    url: 'Working Build: Ludo',
    hasLiveUrl: false,
    stack: ['Flutter'],
    icon: '/assets/projects/ludo.png'
  },
  {
    id: 'ebilling',
    name: 'EBillingWeb',
    kind: 'Web App',
    stage: 'Working',
    isLive: false,
    featured: false,
    tagline: 'Fast web invoicing & customer billing portal.',
    description: 'Streamlined GST-ready invoice generation and customer billing portal in active development.',
    url: 'Working Build: EBillingWeb',
    hasLiveUrl: false,
    stack: ['Angular', 'Spring Boot', 'MongoDB'],
    icon: '/assets/projects/ebilling.ico'
  }
];

export const STAGE_TABS: StageTab[] = [
  {
    id: 'web',
    label: 'Web & SaaS',
    eyebrow: 'ANGULAR • REACT • SUPABASE • FIREBASE',
    headline: 'High-speed web applications live in production',
    stack: ['Angular', 'React', 'Supabase', 'Firebase'],
    projectIds: ['rummy-gang', 'fast-fingers', 'qr-studio']
  },
  {
    id: 'mobile',
    label: 'Mobile Apps',
    eyebrow: 'FLUTTER • DART • MATERIAL 3',
    headline: 'Cross-platform Android & iOS live experiences',
    stack: ['Flutter', 'Dart', 'Firebase', 'Offline Sync'],
    projectIds: ['chant-counter', 'raven-chat', 'salah-mobile']
  },
  {
    id: 'cloud',
    label: 'Backend & Cloud',
    eyebrow: 'AWS • SPRING BOOT • MONGODB',
    headline: 'Resilient APIs, data pipelines & cloud ops',
    stack: ['AWS', 'Spring Boot', 'MongoDB', 'Node.js'],
    projectIds: ['shramik-mobile', 'cvpilot', 'vantage']
  }
];

export const ORBIT_IDS = [
  'rummy-gang',
  'chant-counter',
  'raven-chat',
  'salah-mobile',
  'shramik-mobile',
  'fast-fingers',
  'qr-studio',
  'cvpilot',
  'vantage',
  'my-family-tree'
];

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    title: 'Web Applications & Portals',
    tag: 'Angular / React',
    summary: 'Customer-facing platforms, SaaS dashboards, and internal tools built for clarity and speed.',
    deliverables: ['Responsive SPA architecture', 'Role-based auth & payments', 'SEO & web performance tuning'],
    stack: ['Angular', 'React', 'TypeScript', 'SCSS']
  },
  {
    title: 'Mobile App Development',
    tag: 'Flutter / Mobile',
    summary: 'Single-codebase Android and iOS apps with native feel, offline resilience, and Play Store delivery.',
    deliverables: ['Material 3 adaptive UI', 'Push notifications & sync', 'Store submission & updates'],
    stack: ['Flutter', 'Dart', 'Firebase']
  },
  {
    title: 'Backend APIs & Microservices',
    tag: 'Spring Boot / Node.js',
    summary: 'Clean, maintainable business logic and API gateways designed to handle real production load.',
    deliverables: ['REST & WebSocket APIs', 'JWT & OAuth2 security', 'Automated integration tests'],
    stack: ['Spring Boot', 'Java 21', 'Node.js']
  },
  {
    title: 'Cloud & Database Engineering',
    tag: 'AWS / NoSQL / SQL',
    summary: 'Reliable hosting, CI/CD automation, and schema design tailored to your scale and budget.',
    deliverables: ['AWS EC2 / S3 / Lambda setup', 'MongoDB & Supabase modeling', 'Zero-downtime deployments'],
    stack: ['AWS', 'MongoDB', 'Supabase', 'Firebase']
  }
];

export const DELIVERY_PROCESS: ProcessStep[] = [
  {
    step: '01',
    title: 'Scope & Architecture',
    detail: 'We align on product goals, select the right stack, and map data models before writing code.'
  },
  {
    step: '02',
    title: 'Iterative Build Sprints',
    detail: 'Weekly working builds with real UI previews and API endpoints you can test directly.'
  },
  {
    step: '03',
    title: 'QA & Security Hardening',
    detail: 'Automated tests, responsive device checks, and auth/database rule verification.'
  },
  {
    step: '04',
    title: 'Production & Handover',
    detail: 'Cloud deployment on AWS/Firebase/Supabase plus optional ongoing maintenance.'
  }
];

export const COMPANY_PRINCIPLES: CompanyPrinciple[] = [
  {
    title: 'One Studio, Real Products',
    detail: 'We do not just advise—we ship and operate 17+ real apps and websites under theCode.'
  },
  {
    title: 'Production-First Stack',
    detail: 'Every technology we offer clients—AWS, MongoDB, Supabase, Firebase, Angular, React, Spring Boot—is proven in our own live systems.'
  },
  {
    title: 'Clear Lifecycle Tracking',
    detail: 'Every project progresses transparently from Working builds through In Process milestones to Live Production.'
  }
];

export const CONTACT_SCOPES = ['Full Product MVP', 'Web Platform', 'Mobile App', 'Backend & Cloud', 'Dedicated Support'];
export const CONTACT_TECH_OPTIONS = ['AWS', 'MongoDB', 'Supabase', 'Firebase', 'Angular', 'React', 'Spring Boot', 'Flutter', 'Node.js'];
export const CONTACT_TIMELINES = ['2–4 Weeks', '1–2 Months', '3+ Months', 'Ongoing Retainer'];
