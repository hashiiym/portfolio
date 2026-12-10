import type { ProjectItem, ProjectWorld, WorldConfig } from '@/types/project';

export const WORLD_ORDER: readonly ProjectWorld[] = ['hardware', 'software'];

export const PORTFOLIO_WORLDS: Record<ProjectWorld, WorldConfig> = {
  hardware: {
    id: 'hardware',
    toggleLabel: 'HARDWARE',
    label: '01 / THE PHYSICAL WORLD',
    heading: 'Hardware Lab',
    description: 'Turning ideas into tangible systems.',
    ctaLabel: 'Enter Hardware Lab',
    ctaHref: '/hardware',
    indexSummary: '02 FEATURED SYSTEMS · EMBEDDED & EDGE',
    footerNote: 'PHYSICAL SYSTEMS & PROTOTYPES',
  },
  software: {
    id: 'software',
    toggleLabel: 'SOFTWARE',
    label: '02 / THE DIGITAL WORLD',
    heading: 'Software Studio',
    description: 'Transforming curiosity into digital experiences.',
    ctaLabel: 'Enter Software Studio',
    ctaHref: '/software',
    indexSummary: '02 FEATURED PRODUCTS · WEB & AI',
    footerNote: 'DIGITAL PRODUCTS & ARCHITECTURE',
  },
};

export const PORTFOLIO_PROJECTS: readonly ProjectItem[] = [
  {
    id: 'rfid-attendance-system',
    slug: 'rfid-attendance-system',
    number: '01',
    world: 'hardware',
    featured: true,
    title: 'RFID Attendance System',
    description:
      'IoT hardware solution syncing real-time attendance data directly to Google Sheets.',
    tech: ['ESP32', 'Apps Script', 'C++'],
    githubUrl: 'https://github.com/hashiiym/attendancesystem',
    detailsUrl: '/hardware/rfid-attendance-system',
    visualKind: 'rfid-schematic',
    schematicCode: 'FIG 01 // SPI · WIFI BRIDGE',
    previewRoute: 'NODE // ESP32-WROOM',
    specs: [
      { label: 'MCU', value: 'ESP32' },
      { label: 'FIRMWARE', value: 'C++' },
      { label: 'SYNC', value: 'Google Sheets' },
    ],
    caseStudy: {
      overview:
        'An IoT attendance tracking node engineered around the ESP32 microcontroller to read RFID tags and log attendance records directly into Google Sheets in real time.',
      hardwareComponents: ['ESP32 Microcontroller', 'RFID Reader Module'],
      softwareStack: ['C++ Firmware', 'Google Apps Script'],
      architectureSummary:
        'RFID scan events captured on the ESP32 node are transmitted over Wi-Fi via HTTPS to a Google Apps Script endpoint that appends structured attendance entries.',
    },
  },
  {
    id: 'imagine-cup-mvp',
    slug: 'imagine-cup-mvp',
    number: '02',
    world: 'hardware',
    featured: true,
    title: 'Imagine Cup MVP',
    description:
      'Microsoft Imagine Cup 2026 submission focused on AI-powered accessibility solutions.',
    tech: ['Python', 'Azure', 'Hardware'],
    detailsUrl: '/hardware/imagine-cup-mvp',
    visualKind: 'edge-ai-schematic',
    schematicCode: 'FIG 02 // EDGE · AZURE LOOP',
    previewRoute: 'PROTO // ACCESSIBILITY',
    specs: [
      { label: 'RUNTIME', value: 'Python · Edge' },
      { label: 'CLOUD', value: 'Azure' },
      { label: 'TRACK', value: 'Imagine Cup 2026' },
    ],
    caseStudy: {
      overview:
        'Microsoft Imagine Cup 2026 MVP prototype integrating edge hardware computing and Azure cloud services for AI-powered accessibility.',
      hardwareComponents: ['Edge Compute Prototype', 'Sensor Input Stage'],
      softwareStack: ['Python', 'Azure Cloud Services'],
      architectureSummary:
        'Hardware sensor inputs are processed at the edge and paired with Azure AI services to deliver assistive feedback.',
    },
  },
  {
    id: 'sparkhub',
    slug: 'sparkhub',
    number: '01',
    world: 'software',
    featured: true,
    title: 'SparkHub',
    description:
      'An AI-driven career guidance ecosystem providing personalized roadmaps and mentorship.',
    tech: ['Next.js', 'Cosmos DB', 'Gemini API'],
    githubUrl: 'https://github.com/hashiiym/sparkhub',
    detailsUrl: '/software/sparkhub',
    visualKind: 'sparkhub-ui',
    schematicCode: 'SYS 01 // ROADMAP ENGINE',
    previewRoute: 'sparkhub.app / roadmap',
    specs: [
      { label: 'FRAMEWORK', value: 'Next.js' },
      { label: 'DATABASE', value: 'Cosmos DB' },
      { label: 'MODEL', value: 'Gemini API' },
    ],
    caseStudy: {
      overview:
        'An AI-driven career guidance platform built with Next.js, Cosmos DB, and the Gemini API to generate personalized learning roadmaps and mentorship experiences.',
      softwareStack: ['Next.js', 'Azure Cosmos DB', 'Gemini API'],
      architectureSummary:
        'Next.js application layer orchestrates personalized roadmap generation via Gemini API with user progress persisted in Cosmos DB.',
    },
  },
  {
    id: 'printora',
    slug: 'printora',
    number: '02',
    world: 'software',
    featured: true,
    title: 'Printora',
    description:
      'A 3D-printing startup MVP aiming to streamline custom manufacturing and prototyping.',
    tech: ['React', 'Node.js', 'Stripe'],
    detailsUrl: '/software/printora',
    visualKind: 'printora-ui',
    schematicCode: 'SYS 02 // FABRICATION FLOW',
    previewRoute: 'printora.app / studio',
    specs: [
      { label: 'FRONTEND', value: 'React' },
      { label: 'BACKEND', value: 'Node.js' },
      { label: 'BILLING', value: 'Stripe' },
    ],
    caseStudy: {
      overview:
        'A 3D-printing startup MVP designed to streamline custom manufacturing and rapid prototyping workflows.',
      softwareStack: ['React', 'Node.js', 'Stripe'],
      architectureSummary:
        'React client workflow paired with a Node.js backend and Stripe checkout integration for custom fabrication orders.',
    },
  },
];

export function getProjectsByWorld(world: ProjectWorld): ProjectItem[] {
  return PORTFOLIO_PROJECTS.filter((project) => project.world === world);
}

export function getProjectBySlug(
  world: ProjectWorld,
  slug: string
): ProjectItem | undefined {
  return PORTFOLIO_PROJECTS.find(
    (project) => project.world === world && project.slug === slug
  );
}
