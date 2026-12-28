import type { ProCategory, ProfileConfig } from '../types/index.ts'

export const siteConfig = {
  version: '1.0.0',
  appName: 'Fahri Studio',
  defaultTheme: 'dark' as 'dark' | 'light',
  storagePrefix: 'fahri-v10:',
  legacyStoragePrefixes: ['fahri-v3:', 'fahri-v2:', 'fahri-v1:'],
  seo: {
    title: 'M. Fahri Ramadhan | Information Systems & Data Analytics',
    description:
      "Explore M. Fahri Ramadhan's portfolio in information systems, data analytics, database development and web applications for business and industrial operations.",
    siteUrl: 'https://fahriramadhan16.github.io/',
    ogImage: 'https://fahriramadhan16.github.io/og-image.png',
  },
  featureFlags: {
    showCertificationsInPublic: true,
    allowDummyCertificationsInReview: true,
    showGalleryInPublic: true,
    enableCustomCursor: true,
  },
  motion: {
    pageDuration: 0.22,
    pageOffsetY: 8,
    navSpring: { type: 'spring' as const, stiffness: 420, damping: 35 },
    filterSpring: { type: 'spring' as const, stiffness: 440, damping: 34 },
    cardHoverY: -3,
    cardImageScale: 1.04,
    cardTapScale: 0.98,
    staggerStep: 0.03,
    staggerCap: 0.22,
    modalDuration: 0.2,
    modalInitialScale: 0.96,
  },
  sound: {
    defaultEnabled: true,
    defaultVolume: 0.3,
    dedupeMs: 42,
  },
  navItems: [
    { id: 'home', label: 'Home' },
    { id: 'projects', label: 'Projects' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'music', label: 'Music' },
  ] as const,
}

export const proFilters: readonly ProCategory[] = [
  'All',
  'Web Development',
  'Data Analytics',
  'Information Systems',
  'Database',
  'Geospatial Analysis',
] as const

export const profileConfig: ProfileConfig = {
  name: 'M. Fahri Ramadhan',
  monogram: 'FR',
  headline: 'Information Systems & Data Analytics',
  location: 'Baturaja, South Sumatra, Indonesia',
  shortLocation: 'Baturaja, Indonesia',
  timezone: 'Asia/Jakarta',
  email: 'ramadhanfahri329@gmail.com',
  github: 'https://github.com/Fahriramadhan16',
  linkedin: 'https://www.linkedin.com/in/muhammad-fahri-ramadhan-024b1029b/',
  canonicalUrl: 'https://fahriramadhan16.github.io/',
  education: 'Diploma III Manajemen Informatika, Universitas Sriwijaya',
  educationPeriod: 'Aug 2023 – Oct 2026',
  gpa: '3.91 / 4.00',
  summary:
    'I’m an Informatics Management graduate from Universitas Sriwijaya with experience in data validation, dashboard development, and web-based information systems. I enjoy turning operational challenges into practical digital solutions through structured data, thoughtful design, and software development. I’m particularly interested in how technology can improve business processes and industrial operations.',
  focusAreas: [
    'Information Systems',
    'System Analysis',
    'Data Analytics',
    'Database Management',
    'Web Development',
    'IT Operations',
    'Business Process Improvement',
    'Industrial Information Systems',
  ],
  targetIndustries: [
    'Mining',
    'Oil and Gas',
    'Manufacturing',
    'Energy',
    'Corporate',
    'Technology',
    'Industrial Operations',
  ],
  cover: 'images/banner.gif',
  coverAlt: 'Animated driftwood coastal decor mood board',
  frame: 'images/photo-1.webp',
  profilePhotoPath: 'assets/profile/profile-photo.webp',
  cvPdfPath: 'assets/documents/CV-M-Fahri-Ramadhan.pdf',
  cvFileName: 'CV-M-Fahri-Ramadhan.pdf',
}
