// Isolated v0.1.0 demo archive (15 fictional sample concepts).
// Excluded automatically when VITE_SITE_MODE=public.
import type { DemoCategory, Experience, GalleryItem, Project } from '../types/index.ts'

export const demoFilters: readonly DemoCategory[] = [
  'All',
  'AI & Data',
  'Client Work',
  'Apps & Tools',
] as const

export const demoAvatar = 'images/photo-0.webp'

function makeDemoProject(
  id: number,
  name: string,
  title: string,
  groups: DemoCategory[],
  tags: string[],
  summary: string,
  insight: string,
): Project {
  const slug = name.toLowerCase().replaceAll(' ', '-')
  return {
    slug,
    name,
    title,
    status: 'demo',
    groups,
    tags,
    summary,
    insight,
    year: id <= 8 ? 2026 : 2025,
    role: groups.includes('Client Work') ? 'UI designer (demo)' : 'Design & development (demo)',
    sampleBadge: 'v0.1.0 Demo concept',
    media: [
      {
        id: 'demo-' + id,
        src: 'images/work-' + id + '.webp',
        alt: name + ' illustrative interface concept (demo)',
        caption: name + ' · sample concept illustration',
        width: 318,
        height: 318,
        type: 'concept',
        isDummy: true,
      },
    ],
    links: [],
    caseStudy: {
      context: summary,
      myRole: 'Fictional v0.1.0 demo entry preserved for visual and interaction review.',
      teamBoundary: 'Demo archive entry — not a real client engagement or shipped product.',
      decisions: [insight],
      systemFlow: ['Concept exploration retained from the original 15-card catalog.'],
      techChoices: tags.map((t) => ({ name: t, reason: 'Listed as part of the v0.1.0 demo concept.' })),
      testEvidence: ['Demo fixture verified against original filter counts [15, 11, 2, 4].'],
      limitations: ['Placeholder data and generated mockup artwork only.'],
      nextSteps: ['Switch back to Professional view to review Fahri’s real case studies.'],
    },
  }
}

export const demoProjects: Project[] = [
  makeDemoProject(
    1, 'Whisper', 'A quiet space for anonymous notes', ['Apps & Tools'], ['React', 'TypeScript', 'Supabase'],
    'A private inbox for short messages, with room to reread a note before sending it.',
    'A writer should be able to change their mind. The composer separates drafting from review.',
  ),
  makeDemoProject(
    2, 'Forma ERP', 'Customer and order management', ['Client Work', 'AI & Data'], ['Sales CRM', 'PostgreSQL', 'React'],
    'A shared sales workspace that follows each order from the first conversation to delivery.',
    'A single record keeps order status, notes and the next step visible to both teams.',
  ),
  makeDemoProject(
    3, 'Draftroom', 'From research notes to a first draft', ['AI & Data'], ['AI Agent', 'Search', 'Editor'],
    'A writing assistant that turns scattered research notes into a structured slide deck.',
    'Placing source notes alongside the draft lets reviewers trace every statement.',
  ),
  makeDemoProject(
    4, 'Pulse', 'Customer retention insights', ['AI & Data'], ['Python', 'Azure ML', 'LLM'],
    'A customer dashboard for finding early signs of churn across support conversations.',
    'Shows recent support topics and account history alongside a suggested follow-up.',
  ),
  makeDemoProject(
    5, 'Atlas Sales Analytics', 'Sales and delivery analytics', ['AI & Data'], ['Pandas', 'SQL', 'Streamlit'],
    'A retail dashboard that pairs order value with delivery times and late shipments.',
    'Monthly comparisons help identify which regions slow down at peak order volume.',
  ),
  makeDemoProject(
    6, 'Scholar', 'Scholarship discovery and review', ['Apps & Tools'], ['Laravel', 'MySQL', 'Figma'],
    'A student portal for comparing scholarships, saving opportunities and tracking deadlines.',
    'Reviewers get a separate queue for checking listings before publication.',
  ),
  makeDemoProject(
    7, 'Sora', 'A little island for daily focus', ['Apps & Tools'], ['Canvas', 'TypeScript', 'Audio'],
    'A focus timer set on a floating pixel island with changing skies and quiet breaks.',
    'Uses gradual lighting changes as a calm clock while keeping exact digits readable.',
  ),
  makeDemoProject(
    8, 'Askara', 'Searchable service guides', ['AI & Data'], ['RAG', 'Embeddings', 'API'],
    'A question box for finding explanations and citations in public service manuals.',
    'Pairs a short answer with the section title and revision date.',
  ),
  makeDemoProject(
    9, 'Flux', 'Pipeline health and observability', ['AI & Data'], ['MLflow', 'Docker', 'Grafana'],
    'A monitoring console that puts recent deployments next to live performance trends.',
    'A shared time scale highlights whether latency spikes coincide with a release.',
  ),
  makeDemoProject(
    10, 'Pantry', 'Meal planning with available ingredients', ['AI & Data'], ['Python', 'Ranking', 'SQL'],
    'Recipe recommendations based on the ingredients already in the kitchen.',
    'Recipes with fewer missing ingredients appear first with a short shopping list.',
  ),
  makeDemoProject(
    11, 'Ledger', 'A simple financial journal', ['AI & Data'], ['OCR', 'SQLite', 'Charts'],
    'A personal journal that organizes receipt entries into a monthly spending view.',
    'Requests confirmation of ambiguous receipt amounts before totaling.',
  ),
  makeDemoProject(
    12, 'Terrain', 'An interactive terrain explorer', ['AI & Data'], ['QGIS', 'DEM', 'WebGL'],
    'An elevation explorer for comparing ridges, valleys and slopes in a 3D landscape.',
    'Vertical exaggeration is shown explicitly so relief is never misread as measurement.',
  ),
  makeDemoProject(
    13, 'Archive', 'An architectural project index', ['Client Work'], ['Design', 'CMS', 'React'],
    'A photography-led archive for a small architecture practice and its built spaces.',
    'Concise captions anchor each project to its location and year.',
  ),
  makeDemoProject(
    14, 'Shift', 'Workforce scheduling and reporting', ['AI & Data', 'Apps & Tools'], ['Streamlit', 'Python', 'SQLite'],
    'An employee schedule that flags overlapping assignments before the roster is shared.',
    'Highlights conflicting dates in place so coordinators can compare shifts.',
  ),
  makeDemoProject(
    15, 'Bloom', 'A visual field guide to plants', ['AI & Data'], ['Vision', 'Keras', 'Python'],
    'A plant identification concept that displays candidate species alongside a leaf photo.',
    'Displays multiple candidates and visible leaf features to compare.',
  ),
]

const rawDemoGallery = [
  ['images/photo-4.webp', 'Above the clouds', 'A hiker looking across a misty summit'],
  ['images/photo-5.webp', 'Last light', 'A red bridge over the river at sunset'],
  ['images/photo-3.webp', 'After hours', 'A desk by the window at night'],
  ['images/photo-6.webp', 'Field notes', 'Green rice terraces in morning light'],
  ['images/photo-7.webp', 'Rain check', 'A cup of coffee beside a rainy window'],
  ['images/photo-8.webp', 'South coast', 'Clear water beneath tropical cliffs'],
  ['images/photo-2.webp', 'Daybreak', 'Tea fields and distant mountains'],
  ['images/photo-1.webp', 'Cloud study', 'A towering golden cloud above blue hills'],
  ['images/photo-0.webp', 'Night out', 'A fictional portrait at a stadium'],
] as const

export const demoGallery: GalleryItem[] = rawDemoGallery.map(([src, caption, alt], i) => ({
  id: 'demo-gallery-' + i,
  src,
  caption,
  context: 'Sample gallery image from v0.1.0 demo archive.',
  category: i === 2 || i === 4 ? 'Technology & Workspace' : i === 1 ? 'Industrial & City' : 'Outdoor & Nature',
  alt,
  kind: 'illustrative',
  width: 414,
  height: 414,
  status: 'demo',
}))

export const demoJourney: Experience[] = [
  {
    id: 'demo-forma',
    period: 'Jul – Dec 2026',
    organization: 'Forma Studio',
    role: 'Product Design Intern (demo)',
    kind: 'internship',
    summary: 'Mapped steps from inquiry to confirmed order.',
    highlights: [],
    status: 'demo',
    accentClass: 'logo0',
  },
  {
    id: 'demo-atlas',
    period: 'Feb – Jun 2026',
    organization: 'Atlas Lab',
    role: 'Data Analyst (demo)',
    kind: 'academic',
    summary: 'Built sample dashboards around order volume and retention.',
    highlights: [],
    status: 'demo',
    accentClass: 'logo1',
  },
  {
    id: 'demo-campus',
    period: 'Aug – Dec 2025',
    organization: 'Open Campus',
    role: 'Lab Assistant (demo)',
    kind: 'academic',
    summary: 'Prepared practical exercises in SQL and web development.',
    highlights: [],
    status: 'demo',
    accentClass: 'logo2',
  },
  {
    id: 'demo-school',
    period: '2023 – 2026',
    organization: 'School of Computing',
    role: 'Information Systems (demo)',
    kind: 'education',
    summary: 'Explored database design and web interfaces.',
    highlights: [],
    status: 'demo',
    accentClass: 'logo3',
  },
]
