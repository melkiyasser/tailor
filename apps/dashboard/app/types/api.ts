export type ApplicationStatus =
  | 'pending' | 'applied' | 'interviewing'
  | 'offer' | 'rejected' | 'skipped' | 'withdrawn'

export interface ApplicationRecord {
  id: string
  company: string
  role: string
  archetype: string
  stack: string[]
  companyContext: string
  language: 'fr' | 'en'
  hash: string
  score: number
  grade: string
  recommendation: string
  atsScore: number
  status: ApplicationStatus
  appliedAt: string | null
  dir: string
  promptVersions: Record<string, string>
  tweaked: boolean
  tweakNotes: string
  humanNotes: string
  createdAt: string
  updatedAt: string
}

export interface HealthResponse {
  ok: boolean
  checks: {
    apiKey: boolean
    cvMd: boolean
    prefsJson: boolean
    skillsCache: boolean
    tracker: boolean
    prompts: boolean
    templates: boolean
  }
}

export interface ProfileResponse {
  prefs: {
    name: string
    email: string
    phone: string
    location: string
    linkedin: string
    github: string
    website: string
    targetRoles: string[]
    salaryMin: number
    salaryMax: number
    locations: string[]
    remotePolicy: string
    workLanguages: string[]
    noticePeriod: string
    excludeCompanies: string[]
    seniorityTarget: string[]
    archetypes: string[]
  }
  cache: {
    builtAt: string
    stack: string[]
    yearsTotal: number
    proofPoints: unknown[]
    experiences: unknown[]
    strengths: string[]
    softSkills: string[]
    languages: { lang: string; level: string }[]
    archetypes: string[]
    skillCategories: Record<string, string[]>
  }
}

export interface ApplicationDetailResponse {
  record: ApplicationRecord
  files: { name: string; url: string }[]
}

export interface PipelineResult {
  id: string
  record: ApplicationRecord
  jd: {
    company: string
    role: string
    language: 'fr' | 'en'
    seniority: 'junior' | 'mid' | 'senior' | 'lead' | 'head' | 'unknown'
    remote: 'full' | 'hybrid' | 'onsite' | 'unknown'
    stack: string[]
    requirements: string[]
    niceToHave: string[]
    salaryMentioned: string | null
    sector: string | null
    companySize: 'startup' | 'scaleup' | 'enterprise' | 'unknown'
    archetype: string
  }
  fit: {
    overall: number
    grade: string
    dimensions: {
      roleMatch:       { score: number; reason: string }
      skillsAlignment: { score: number; matched: string[]; missing: string[] }
      seniority:       { score: number; reason: string }
      remote:          { score: number; reason: string }
      companyCulture:  { score: number; reason: string }
    }
    recommendation: 'apply' | 'consider' | 'skip'
    gateFailed: boolean
    gateReason: string | null
  }
  ats: {
    score: number
    keywordsFound: string[]
    keywordsMissing: string[]
    flags: string[]
    suggestions: string[]
  }
  cvContent: object
  coverHtml: string
  duplicate: ApplicationRecord | null
  cost: {
    totalCostUsd: number
    rows: Array<{ step: string; tokens: number; costUsd: number }>
  }
}

export interface UpdateBody {
  status?: ApplicationStatus
  humanNotes?: string
  tweakNotes?: string
  appliedAt?: string
}

export interface OfferFile {
  filename: string
  preview: string
  sizeBytes: number
  createdAt: string
}

export interface RunPipelineBody {
  jdText: string
  skipInterview?: boolean
  tweakInstructions?: string
  forceProceed?: boolean
}
