export type SkillCategory = 'dev' | 'conception' | 'graphisme'
export type ProjectCategory = 'dev' | 'graphisme'
export type ProjectStatus = 'draft' | 'published'
export type ModerationStatus = 'pending' | 'published' | 'rejected'
export type ExperienceKind = 'work' | 'education'
export type PhotoSlot = 'hero' | 'about' | 'gallery'
export type DeviceType = 'desktop' | 'mobile' | 'tablet' | 'other'

export interface Skill {
  id: number
  category: SkillCategory
  name: string
  level: string | null
  sortOrder: number
}

export interface Experience {
  id: number
  kind: ExperienceKind
  organization: string
  roleTitle: string
  periodLabel: string
  location: string | null
  summary: string
  sortOrder: number
}

export interface ProjectImage {
  id: number
  projectId: number
  filename: string
  altText: string
  caption: string | null
  width: number
  height: number
  isCover: boolean
  sortOrder: number
}

export interface Project {
  id: number
  slug: string
  title: string
  subtitle: string
  category: ProjectCategory
  contextText: string
  roleText: string
  description: string
  resultText: string
  stack: string[]
  demoUrl: string | null
  repoUrl: string | null
  status: ProjectStatus
  featured: boolean
  sortOrder: number
  yearLabel: string | null
  publishedAt: string | null
  createdAt: string
  updatedAt: string
  images?: ProjectImage[]
  coverImage?: ProjectImage | null
}

export interface SitePhoto {
  id: number
  filename: string
  altText: string
  slot: PhotoSlot
  isPrimary: boolean
  width: number
  height: number
  sortOrder: number
}

export interface PublicComment {
  id: number
  projectId: number
  authorName: string
  body: string
  createdAt: string
}

export interface AdminComment extends PublicComment {
  authorEmail: string
  status: ModerationStatus
  projectTitle?: string
  projectSlug?: string
  moderatedAt: string | null
}

export interface Testimonial {
  id: number
  authorName: string
  authorRole: string | null
  rating: number
  body: string
  status: ModerationStatus
  createdAt: string
  moderatedAt?: string | null
}

export interface ContactMessage {
  id: number
  senderName: string
  senderEmail: string
  subject: string
  body: string
  isRead: boolean
  createdAt: string
}

export interface PrivateLinkSummary {
  id: number
  projectId: number | null
  projectTitle?: string | null
  label: string
  expiresAt: string
  maxViews: number | null
  viewCount: number
  revoked: boolean
  lastViewedAt: string | null
  createdAt: string
}

export interface PrivateLinkPayload {
  demoUrl?: string
  username?: string
  password?: string
  notes?: string
}

export interface AuditLogEntry {
  id: number
  userId: number | null
  action: string
  entityType: string | null
  entityId: string | null
  meta: Record<string, unknown> | null
  createdAt: string
}

export interface SiteSettingsMap {
  siteTitle: string
  tagline: string
  location: string
  contactEmail: string
  contactPhone: string
  whatsappNumber: string
  githubUrl: string
  linkedinUrl: string
  availabilityNote: string
  legalName: string
  legalAddress: string
  hostingProvider: string
  [key: string]: string
}

export interface AnalyticsOverview {
  days: number
  uniqueVisitors: number
  pageViews: number
  commentsCount: number
  testimonialsCount: number
  averageRating: number | null
  daily: Array<{ date: string; pageViews: number; uniqueVisitors: number }>
  topProjects: Array<{ projectId: number; title: string; slug: string; views: number }>
  referrers: Array<{ source: string; views: number }>
  countries: Array<{ country: string; views: number }>
  devices: Array<{ device: DeviceType; views: number }>
}

export interface ApiErrorPayload {
  error: {
    code: string
    message: string
    fields?: Record<string, string>
  }
}

export interface AuthSessionState {
  authenticated: boolean
  twoFactorVerified: boolean
  totpEnabled: boolean
  maskedEmail?: string
  devFallback?: boolean
  csrfToken?: string
  user?: {
    id: number
    email: string
    name: string
  }
}
