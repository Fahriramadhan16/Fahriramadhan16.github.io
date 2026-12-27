export type ContentStatus = 'demo' | 'draft' | 'published'
export type AppMode = 'production' | 'review'
export type CatalogMode = 'pro' | 'demo'

export type ProCategory =
  | 'All'
  | 'Web Development'
  | 'Data Analytics'
  | 'Information Systems'
  | 'Database'
  | 'Geospatial Analysis'

export type DemoCategory = 'All' | 'AI & Data' | 'Client Work' | 'Apps & Tools'

export type GalleryCategory =
  | 'All'
  | 'Technology & Workspace'
  | 'Outdoor & Nature'
  | 'Industrial & City'

export type MediaItem = {
  id: string
  src: string
  alt: string
  caption: string
  width: number
  height: number
  type: 'screenshot' | 'mockup' | 'diagram' | 'concept' | 'photo'
  isDummy?: boolean
  badge?: 'Interface Illustration' | 'Concept Preview' | 'Sample Data'
  objectPosition?: string
}

export type ProjectLink = {
  label: string
  url: string
  kind: 'demo' | 'repo' | 'video' | 'docs'
  note?: string
  status?: 'live' | 'unconfirmed' | 'auth-required' | 'pending'
}

export type CaseStudySection = {
  context: string
  problemStatement?: string
  objectives?: string[]
  myRole: string
  teamBoundary: string
  keyFeatures?: string[]
  decisions: string[]
  systemFlow: string[]
  techChoices: { name: string; reason: string }[]
  testEvidence: string[]
  results?: string
  limitations: string[]
  nextSteps: string[]
}

export type Project = {
  slug: string
  name: string
  title: string
  status: ContentStatus
  featured?: boolean
  groups: string[]
  tags: string[]
  summary: string
  insight: string
  year: number
  period?: string
  role: string
  media: MediaItem[]
  links: ProjectLink[]
  caseStudy: CaseStudySection
  sampleBadge?: string
}

export type Experience = {
  id: string
  period: string
  organization: string
  role: string
  kind: 'internship' | 'organization' | 'academic' | 'education'
  summary: string
  highlights: string[]
  status: ContentStatus
  accentClass: string
}

export type SkillItem = {
  name: string
  proofSlug?: string
  proofLabel?: string
}

export type SkillGroup = {
  label: string
  items: SkillItem[]
}

export type Certification = {
  id: string
  name: string
  issuer: string
  issueDate: string
  credentialId?: string
  verifyUrl?: string
  image?: string
  category: string
  skills: string[]
  status: ContentStatus
}

export type GalleryItem = {
  id: string
  src: string
  caption: string
  context: string
  category: Exclude<GalleryCategory, 'All'>
  date?: string
  alt: string
  kind: 'documentation' | 'illustrative'
  width: number
  height: number
  status: ContentStatus
}

export type ProfileConfig = {
  name: string
  monogram: string
  headline: string
  location: string
  shortLocation: string
  timezone: string
  email: string
  github: string
  linkedin: string
  canonicalUrl: string
  education: string
  educationPeriod: string
  gpa: string
  summary: string
  focusAreas: string[]
  targetIndustries: string[]
  cover: string
  coverAlt: string
  frame: string
  profilePhotoPath: string
  cvPdfPath: string
  cvFileName: string
}

export type WhisperMessage = {
  id: string
  body: string
  createdAt: string
  isRead: boolean
  isSynthetic: boolean
}

export type WhisperSendResult =
  | { ok: true; simulated: true; id: string; createdAt: string; message: string }
  | {
      ok: false
      code: 'INVALID_NOTE' | 'RATE_LIMIT' | 'NETWORK_ERROR' | 'IN_FLIGHT'
      message: string
    }

export type WhisperInboxFilter = 'all' | 'unread' | 'read'

export type WhisperAdminPage = {
  items: WhisperMessage[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  unreadCount: number
  readCount: number
  allTotal: number
}
