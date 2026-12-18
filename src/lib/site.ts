import type {
  ProfileData,
  SiteSettingsData,
} from '@/types/portfolio';

export interface TrajectoryItem {
  date: string;
  title: string;
  organization: string;
  bullets: string[];
  category: 'education' | 'positions' | 'achievements';
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export const SITE_CONFIG = {
  name: 'Muhammed Hashim C H',
  title: 'Muhammed Hashim C H — IoT & Embedded Systems Developer',
  description:
    'Portfolio of Muhammed Hashim C H, an IoT and Embedded Systems Developer. Student at IIT Madras, pursuing B.Tech ECE and BS Data Science.',
  url: 'https://muhammedhashim.vercel.app',
  repository: 'https://github.com/hashiiym/portfolio',
  role: 'IoT & Embedded Systems Developer',
  tagline: 'Building intelligent things — one circuit at a time.',
  availability: 'Available for work',
  email: 'hashimhakim369@gmail.com',
  socials: {
    github: 'https://github.com/hashiiym',
    linkedin: 'https://linkedin.com/in/muhammed-hashim-ch',
    x: 'https://x.com/hashiiym',
  },
} as const;

export const ROUTES = [
  { href: '/', label: 'Home' },
  { href: '/hardware', label: 'Hardware Lab' },
  { href: '/software', label: 'Software Studio' },
  { href: '/workshops', label: 'Workshops' },
  { href: '/journal', label: 'Journal' },
  { href: '/playground', label: 'Playground' },
  { href: '/about', label: 'About' },
  { href: '/now', label: 'Now' },
  { href: '/contact', label: 'Contact' },
] as const;

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    title: 'Embedded & Hardware',
    items: ['Arduino', 'ESP32', 'Raspberry Pi', 'STM32', 'RTOS', 'C', 'C++'],
  },
  {
    title: 'IoT & Connectivity',
    items: ['MQTT', 'HTTP', 'BLE', 'Wi-Fi', 'LoRa', 'Node-RED', 'Zigbee'],
  },
  {
    title: 'Software & Tools',
    items: ['Python', 'Git', 'Linux', 'PlatformIO', 'VS Code', 'FreeRTOS'],
  },
];

export const TRAJECTORY_ITEMS: readonly TrajectoryItem[] = [
  {
    category: 'education',
    date: 'Aug 2025 – May 2029',
    title: 'BS in Data Science and Applications',
    organization: 'Indian Institute of Technology Madras',
    bullets: [
      'Foundation level program focusing on programming, data analysis, and statistics',
      'Practical application of Python, SQL, and database management systems',
      'Community-driven study groups and technical collaborative projects',
    ],
  },
  {
    category: 'education',
    date: 'Aug 2025 – May 2029',
    title: 'B.Tech in Electronics and Communication Engineering',
    organization: 'Government Engineering College Palakkad',
    bullets: [
      'Focusing on core electronics, circuit design, and signal processing',
      'Active participation in hardware development labs and embedded prototyping',
      'Hands-on exploration of microcontroller architectures and analog electronics',
    ],
  },
  {
    category: 'positions',
    date: 'Feb 2026 – Present',
    title: 'Membership Development Coordinator',
    organization: 'IEEE GEC Palakkad Student Branch',
    bullets: [
      'Drive recruitment and onboarding of new IEEE members within the college chapter',
      'Coordinate campaigns, orientation sessions, and tech engagement events',
      'Collaborate with branch executives to run technical workshops and labs',
    ],
  },
  {
    category: 'positions',
    date: 'Apr 2026 – Present',
    title: 'IoT Interest Group Lead',
    organization: 'MuLearn GEC Palakkad',
    bullets: [
      'Organize IoT-focused technical sessions, workshops, and hands-on hackathons',
      'Mentor peers in ESP32, Arduino programming, and sensor integration techniques',
      'Cultivate an active learning community for embedded systems and IoT engineering',
    ],
  },
  {
    category: 'achievements',
    date: '2026',
    title: 'Google Gemini Student Ambassador',
    organization: 'Google Student Ambassador Program',
    bullets: [
      'Selected to represent and promote Google Gemini AI capabilities in campus tech events',
      'Deliver presentations, workshops, and guide developers on Gemini API integrations',
      'Explore cutting-edge workflows connecting generative AI models with IoT edge nodes',
    ],
  },
  {
    category: 'achievements',
    date: '2026',
    title: 'Microsoft Imagine Cup MVP',
    organization: 'Microsoft Imagine Cup MVP Submission',
    bullets: [
      'Designed an innovative AI-powered accessibility solution for hardware-software systems',
      'Engineered functional prototype integrating edge computing and Azure cloud services',
      'Demonstrated proof-of-concept addressing complex real-world accessibility issues',
    ],
  },
];

export const DEFAULT_PROFILE: ProfileData = {
  slug: 'primary',
  name: SITE_CONFIG.name,
  role: SITE_CONFIG.role,
  tagline: SITE_CONFIG.tagline,
  availability: SITE_CONFIG.availability,
  email: SITE_CONFIG.email,
  aboutHeading: 'Engineer by logic, creator by nature.',
  bioParagraphs: [
    'I am a 19-year-old student passionate about the synergy between hardware and software. Currently, I am pursuing a B.Tech in Electronics and Communication Engineering (ECE) alongside a BS in Data Science and Applications at IIT Madras.',
    'As a 2026 Google Gemini Student Ambassador, I am actively exploring the capabilities of AI to build smarter, more capable embedded systems. My goal is to secure a role as an embedded engineer or eventually become a tech founder.',
  ],
  stats: [
    { value: '12+', label: 'Projects Built' },
    { value: '3+', label: 'Years Exploring' },
    { value: '∞', label: 'Problems to Solve' },
  ],
  portraitUrl: '/images/portrait.jpg',
  socials: {
    github: SITE_CONFIG.socials.github,
    linkedin: SITE_CONFIG.socials.linkedin,
    x: SITE_CONFIG.socials.x,
  },
  seoTitle: SITE_CONFIG.title,
  seoDescription: SITE_CONFIG.description,
};

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  key: 'default',
  sectionVisibility: {
    hero: true,
    about: true,
    skills: true,
    trajectory: true,
    projects: true,
    workshops: true,
    journal: false,
    now: false,
    contact: true,
  },
  animationPreferences: {
    enableAnimations: true,
    reducedMotion: false,
    enableHeroGlow: true,
    enableParallax: true,
  },
};
