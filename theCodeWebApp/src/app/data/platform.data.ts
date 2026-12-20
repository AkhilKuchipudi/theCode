export type ProjectKind = 'Mobile App' | 'Web App' | 'Website';
export type ProjectStage = 'Production' | 'Undergoing' | 'Built';

export interface ProjectEntry {
  id: string;
  name: string;
  kind: ProjectKind;
  stage: ProjectStage;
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

export const PROJECTS: ProjectEntry[] = [
  {
    id: 'cvpilot',
    name: 'CVPilot',
    kind: 'Web App',
    stage: 'Production',
    featured: true,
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
    stage: 'Production',
    featured: true,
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
    stage: 'Production',
    featured: true,
    tagline: 'Interactive family lineage & heritage platform.',
    description: 'Explore, build, and privately share family trees and ancestry milestones online.',
    url: 'https://myfamilytree.app/',
    hasLiveUrl: true,
    stack: ['Angular', 'Firebase'],
    icon: '/assets/projects/myfamilytree.ico'
  },
  {
    id: 'timeledger',
    name: 'TimeLedger',
    kind: 'Web App',
    stage: 'Production',
    featured: true,
    tagline: 'Smart time tracking & project billing ledger.',
    description: 'Track billable hours, project milestones, and financial clarity for teams.',
    url: 'https://timeledger.com/',
    hasLiveUrl: true,
    stack: ['Angular', 'Spring Boot'],
    icon: '/assets/projects/timeledger.ico'
  },
  {
    id: 'fast-fingers',
    name: 'Fast Fingers First',
    kind: 'Website',
    stage: 'Production',
    featured: false,
    tagline: 'Real-time WPM typing speed & accuracy trainer.',
    description: 'Test typing speed, track WPM accuracy, and practice touch typing in the browser.',
    url: 'https://fastfingersfirst.web.app/',
    hasLiveUrl: true,
    stack: ['Angular', 'Firebase'],
    icon: '/assets/projects/fastfingers.ico'
  },
  {
    id: 'rummy-gang',
    name: 'Rummy Gang',
    kind: 'Web App',
    stage: 'Production',
    featured: false,
    tagline: 'Live multiplayer Rummy scoreboard & match tracker.',
    description: 'Real-time scoreboard, round history, and player management across Web and Flutter.',
    url: 'https://rummygang.web.app/',
    hasLiveUrl: true,
    stack: ['Angular', 'Flutter', 'Firebase'],
    icon: '/assets/projects/rummygang.png'
  },
  {
    id: 'qr-studio',
    name: 'QR Studio',
    kind: 'Web App',
    stage: 'Production',
    featured: false,
    tagline: 'Custom QR code generator & visual designer.',
    description: 'Create styled QR codes for links, menus, and cards with instant PNG/SVG export.',
    url: 'https://qrgeneratestudio.web.app/',
    hasLiveUrl: true,
    stack: ['Angular', 'Firebase'],
    icon: '/assets/projects/qrcode.ico'
  },
  {
    id: 'shramik-mobile',
    name: 'Shramik',
    kind: 'Mobile App',
    stage: 'Undergoing',
    featured: true,
    tagline: 'Workforce attendance & shift calendar app.',
    description: 'Mobile workforce companion in active expansion for calendar-driven attendance and verified check-ins.',
    url: 'Active Studio Build: Shramik',
    hasLiveUrl: false,
    stack: ['Flutter', 'Dart', 'Firebase'],
    icon: '/assets/projects/shramik.svg'
  },
  {
    id: 'turf-now',
    name: 'turfNow',
    kind: 'Website',
    stage: 'Undergoing',
    featured: false,
    tagline: 'Sports turf discovery & slot booking platform.',
    description: 'Venue discovery, live slot calendar, and instant ground booking experience currently in active iteration.',
    url: 'Active Studio Build: turfNow',
    hasLiveUrl: false,
    stack: ['Angular', 'Node.js', 'MongoDB'],
    icon: '/assets/projects/turfnow.ico'
  },
  {
    id: 'super-tambola',
    name: 'SuperTambola',
    kind: 'Web App',
    stage: 'Undergoing',
    featured: false,
    tagline: 'Animated Tambola / Housie board with auto-play.',
    description: 'Digital number caller with smooth host animations and multiplayer sync under active enhancement.',
    url: 'Active Studio Build: SuperTambola',
    hasLiveUrl: false,
    stack: ['Angular', 'Supabase'],
    icon: '/assets/projects/supertambola.ico'
  },
  {
    id: 'ebilling',
    name: 'EBillingWeb',
    kind: 'Web App',
    stage: 'Undergoing',
    featured: false,
    tagline: 'Fast web invoicing & customer billing portal.',
    description: 'Streamlined GST-ready invoice generation and customer billing portal under active backend integration.',
    url: 'Active Studio Build: EBillingWeb',
    hasLiveUrl: false,
    stack: ['Angular', 'Spring Boot', 'MongoDB'],
    icon: '/assets/projects/ebilling.ico'
  },
  {
    id: 'salah-mobile',
    name: 'Salah Mobile',
    kind: 'Mobile App',
    stage: 'Built',
    featured: true,
    tagline: 'Masjid prayer timetables & Azan/Jamat reminders.',
    description: 'Flutter Material 3 mobile app built for nearby masjid discovery and accurate daily prayer schedules.',
    url: 'https://salah-a5b36.web.app/',
    hasLiveUrl: false,
    stack: ['Flutter', 'Firebase', 'Firestore'],
    icon: '/assets/projects/salah.png'
  },
  {
    id: 'raven-chat',
    name: 'RavenChat',
    kind: 'Mobile App',
    stage: 'Built',
    featured: false,
    tagline: 'Real-time mobile chat & community messaging.',
    description: 'Complete Flutter messaging application backed by Firebase real-time synchronization.',
    url: 'Completed Release: RavenChat',
    hasLiveUrl: false,
    stack: ['Flutter', 'Firebase'],
    icon: '/assets/projects/raven.png'
  },
  {
    id: 'neon-player',
    name: 'NeonPlayer',
    kind: 'Mobile App',
    stage: 'Built',
    featured: false,
    tagline: 'Clean Flutter mobile video player.',
    description: 'Lightweight mobile video playback app with gesture controls and local folder browsing.',
    url: 'Completed Release: NeonPlayer',
    hasLiveUrl: false,
    stack: ['Flutter', 'Dart'],
    icon: '/assets/projects/neonplayer.png'
  },
  {
    id: 'chant-counter',
    name: 'ChantCounter',
    kind: 'Mobile App',
    stage: 'Built',
    featured: false,
    tagline: 'Mindful mantra & streak counter for mobile & web.',
    description: 'Distraction-free daily chant counter built across Flutter and Angular.',
    url: 'Completed Release: ChantCounter',
    hasLiveUrl: false,
    stack: ['Flutter', 'Angular'],
    icon: '/assets/projects/chantcounter.png'
  },
  {
    id: 'cric-score',
    name: 'CricScore',
    kind: 'Mobile App',
    stage: 'Built',
    featured: false,
    tagline: 'Live cricket match & ball-by-ball scorer.',
    description: 'Complete mobile scorer for local cricket matches tracking runs, wickets, and run rates.',
    url: 'Completed Release: CricScore',
    hasLiveUrl: false,
    stack: ['Flutter'],
    icon: '/assets/projects/cricscore.png'
  },
  {
    id: 'ludo-app',
    name: 'Ludo',
    kind: 'Mobile App',
    stage: 'Built',
    featured: false,
    tagline: 'Cross-platform Flutter Ludo board game.',
    description: 'Classic multiplayer Ludo built in Flutter.',
    url: 'Completed Release: Ludo',
    hasLiveUrl: false,
    stack: ['Flutter'],
    icon: '/assets/projects/ludo.png'
  }
];

export const STAGE_TABS: StageTab[] = [
  {
    id: 'web',
    label: 'Web & SaaS',
    eyebrow: 'ANGULAR • REACT • SUPABASE • FIREBASE',
    headline: 'High-speed web applications deployed globally',
    stack: ['Angular', 'React', 'Supabase', 'Firebase'],
    projectIds: ['cvpilot', 'vantage', 'timeledger']
  },
  {
    id: 'mobile',
    label: 'Mobile Apps',
    eyebrow: 'FLUTTER • DART • MATERIAL 3',
    headline: 'Cross-platform Android & iOS experiences',
    stack: ['Flutter', 'Dart', 'Firebase', 'Offline Sync'],
    projectIds: ['salah-mobile', 'shramik-mobile', 'raven-chat']
  },
  {
    id: 'cloud',
    label: 'Backend & Cloud',
    eyebrow: 'AWS • SPRING BOOT • MONGODB',
    headline: 'Resilient APIs, data pipelines & cloud ops',
    stack: ['AWS', 'Spring Boot', 'MongoDB', 'Node.js'],
    projectIds: ['ebilling', 'turf-now', 'my-family-tree']
  }
];

export const ORBIT_IDS = [
  'cvpilot',
  'vantage',
  'salah-mobile',
  'shramik-mobile',
  'my-family-tree',
  'timeledger',
  'rummy-gang',
  'fast-fingers',
  'qr-studio',
  'raven-chat'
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
    detail: 'Every project moves transparently from Undergoing build to Built release and Production operation.'
  }
];

export const CONTACT_SCOPES = ['Full Product MVP', 'Web Platform', 'Mobile App', 'Backend & Cloud', 'Dedicated Support'];
export const CONTACT_TECH_OPTIONS = ['AWS', 'MongoDB', 'Supabase', 'Firebase', 'Angular', 'React', 'Spring Boot', 'Flutter', 'Node.js'];
export const CONTACT_TIMELINES = ['2–4 Weeks', '1–2 Months', '3+ Months', 'Ongoing Retainer'];
