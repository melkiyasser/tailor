import { z } from 'zod'

// ─────────────────────────────────────────────────────────────────────────────
// USER PROFILE & PREFERENCES
// ─────────────────────────────────────────────────────────────────────────────

export const UserPrefsSchema = z.object({
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  location: z.string().optional(),
  linkedin: z.string().optional(),
  github: z.string().optional(),
  website: z.string().optional(),
  targetRoles: z.array(z.string()),
  salaryMin: z.number(),                         // gross annual, euros
  salaryMax: z.number(),
  locations: z.array(z.string()),                // ["Paris", "Remote"]
  remotePolicy: z.enum(['full', 'hybrid', 'onsite', 'any']),
  workLanguages: z.array(z.enum(['fr', 'en'])),
  noticePeriod: z.string(),                      // "1 mois", "immédiat"
  excludeCompanies: z.array(z.string()),
  seniorityTarget: z.array(z.string()),          // ["senior", "lead"]
  archetypes: z.array(z.string()),               // ["frontend", "fullstack", "devops"]
})

export type UserPrefs = z.infer<typeof UserPrefsSchema>

// ─────────────────────────────────────────────────────────────────────────────
// PROOF POINTS — atomic units of your career story
// These live in cv.md and are parsed into SkillsCache
// ─────────────────────────────────────────────────────────────────────────────

export const ProofPointSchema = z.object({
  id: z.string(),                                // PP001, PP002...
  title: z.string(),                             // short label for display
  tags: z.array(z.string()),                     // keywords for JD matching
  impact: z.string(),                            // "did X, achieved Y" — one sentence
  context: z.string(),                           // team size, timeline, ownership
  stack: z.array(z.string()),                    // techs used in this specific story
  scope: z.enum(['work', 'side', 'open-source', 'freelance']),
})

export type ProofPoint = z.infer<typeof ProofPointSchema>

// ─────────────────────────────────────────────────────────────────────────────
// SKILLS CACHE — compressed profile, generated once from cv.md
// Never edit manually — always rebuild with build-profile command
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// EXPERIENCE SOURCE — tagged bullet pool parsed from cv.md ## Experience entries
// Stored in SkillsCache so Sonnet can select bullets and role titles per archetype
// ─────────────────────────────────────────────────────────────────────────────

export const ExperienceBulletSchema = z.object({
  text: z.string(),
  archetypes: z.array(z.string()),               // [] = always show (untagged or [all])
})

export const ExperienceSourceSchema = z.object({
  company: z.string(),
  location: z.string(),
  period: z.string(),
  defaultRole: z.string(),
  roleVariants: z.record(z.string()).optional(), // { frontend: "...", fullstack: "..." }
  bullets: z.array(ExperienceBulletSchema),
  tags: z.array(z.string()),
})

export type ExperienceBullet = z.infer<typeof ExperienceBulletSchema>
export type ExperienceSource = z.infer<typeof ExperienceSourceSchema>

export const SkillsCacheSchema = z.object({
  builtAt: z.string(),                           // ISO date — staleness check
  stack: z.array(z.string()),                    // full deduplicated tech list
  yearsTotal: z.number(),
  proofPoints: z.array(ProofPointSchema),
  experiences: z.array(ExperienceSourceSchema).optional(), // tagged bullet pool from ## Experience
  strengths: z.array(z.string()),
  softSkills: z.array(z.string()),
  languages: z.array(z.object({
    lang: z.string(),
    level: z.string(),
  })),
  archetypes: z.array(z.string()),               // detected roles this profile fits
  skillCategories: z.record(z.string()),         // { "Frontend": "React, TypeScript..." }
})

export type SkillsCache = z.infer<typeof SkillsCacheSchema>

// ─────────────────────────────────────────────────────────────────────────────
// EXTRACTED JD — output of Haiku extraction step
// ─────────────────────────────────────────────────────────────────────────────

export const ExtractedJDSchema = z.object({
  company: z.string(),
  role: z.string(),
  hash: z.string(),                              // SHA-256 of first 500 chars — dedup key
  language: z.enum(['fr', 'en']),
  seniority: z.enum(['junior', 'mid', 'senior', 'lead', 'head', 'unknown']),
  remote: z.enum(['full', 'hybrid', 'onsite', 'unknown']),
  stack: z.array(z.string()),                    // explicitly mentioned techs
  requirements: z.array(z.string()),             // must-haves
  niceToHave: z.array(z.string()),
  salaryMentioned: z.string().nullable(),
  sector: z.string().nullable(),
  companySize: z.enum(['startup', 'scaleup', 'enterprise', 'unknown']),
  archetype: z.enum(['frontend', 'backend', 'fullstack', 'devops', 'mobile', 'unknown']),
  rawText: z.string(),                           // kept for generation context
})

export type ExtractedJD = z.infer<typeof ExtractedJDSchema>

// ─────────────────────────────────────────────────────────────────────────────
// FIT SCORE — output of Haiku scoring step
// ─────────────────────────────────────────────────────────────────────────────

export const FitScoreSchema = z.object({
  overall: z.number().min(1).max(5),
  grade: z.enum(['A', 'B', 'C', 'D', 'F']),
  dimensions: z.object({
    roleMatch: z.object({
      score: z.number().min(1).max(5),
      reason: z.string(),
    }),
    skillsAlignment: z.object({
      score: z.number().min(1).max(5),
      matched: z.array(z.string()),
      missing: z.array(z.string()),
    }),
    seniority: z.object({
      score: z.number().min(1).max(5),
      reason: z.string(),
    }),
    remote: z.object({
      score: z.number().min(1).max(5),
      reason: z.string(),
    }),
    companyCulture: z.object({
      score: z.number().min(1).max(5),
      reason: z.string(),
    }),
  }),
  recommendation: z.enum(['apply', 'consider', 'skip']),
  gateFailed: z.boolean(),
  gateReason: z.string().nullable(),
})

export type FitScore = z.infer<typeof FitScoreSchema>

// ─────────────────────────────────────────────────────────────────────────────
// ATS RESULT — output of Haiku ATS check step
// ─────────────────────────────────────────────────────────────────────────────

export const ATSResultSchema = z.object({
  score: z.number().min(0).max(100),
  keywordsFound: z.array(z.string()),
  keywordsMissing: z.array(z.string()),
  flags: z.array(z.string()),                    // formatting issues detected
  suggestions: z.array(z.string()),              // actionable fixes
})

export type ATSResult = z.infer<typeof ATSResultSchema>

// ─────────────────────────────────────────────────────────────────────────────
// CV CONTENT — format-agnostic structured output from Sonnet
// This is what gets rendered to HTML or LaTeX — never raw markup
// Maps directly to Awesome-CV section types:
//   cvparagraph → summary
//   cventries   → experience, education, projects, presentations
//   cvskills    → skills
//   cvhonors    → certifications
// ─────────────────────────────────────────────────────────────────────────────

export const ContactSchema = z.object({
  name: z.string(),
  title: z.string(),                             // role title adapted per application
  email: z.string(),
  phone: z.string(),
  location: z.string(),
  linkedin: z.string().optional(),
  github: z.string().optional(),
  website: z.string().optional(),
})

export const ExperienceEntrySchema = z.object({
  role: z.string(),
  company: z.string(),
  location: z.string(),
  period: z.string(),                            // "Jan. 2024 - Present"
  bullets: z.array(z.string()).max(4),           // impact-first, reordered by JD relevance
})

export const EducationEntrySchema = z.object({
  degree: z.string(),
  institution: z.string(),
  location: z.string().optional(),
  period: z.string().optional(),
  bullets: z.array(z.string()).optional(),
})

export const SkillCategorySchema = z.object({
  category: z.string(),                          // "Frontend", "Backend", "DevOps"
  skills: z.string(),                            // comma-separated, JD keywords first
})

export const CertificationSchema = z.object({
  name: z.string(),
  issuer: z.string(),
  credentialId: z.string().optional(),
  date: z.string(),
})

export const ProjectSchema = z.object({
  name: z.string(),
  role: z.string().optional(),
  period: z.string().optional(),
  bullets: z.array(z.string()),
  url: z.string().optional(),
})

export const PresentationSchema = z.object({
  role: z.string(),
  event: z.string(),
  location: z.string(),
  date: z.string(),
  bullets: z.array(z.string()).optional(),
})

export const CVContentSchema = z.object({
  contact: ContactSchema,
  summary: z.string(),                           // 3-4 sentences, adapted per JD
  experience: z.array(ExperienceEntrySchema),
  skills: z.array(SkillCategorySchema),
  // Optional sections — LLM includes only when relevant to JD/archetype
  education: z.array(EducationEntrySchema).optional(),
  certifications: z.array(CertificationSchema).optional(),
  projects: z.array(ProjectSchema).optional(),
  presentations: z.array(PresentationSchema).optional(),
})

export type CVContent = z.infer<typeof CVContentSchema>

// ─────────────────────────────────────────────────────────────────────────────
// GENERATION CONTEXT — assembled in memory, passed to all generative steps
// Never persisted to disk — built fresh per pipeline run
// ─────────────────────────────────────────────────────────────────────────────

export const GenerationContextSchema = z.object({
  jd: ExtractedJDSchema,
  fit: FitScoreSchema,
  profile: SkillsCacheSchema,
  prefs: UserPrefsSchema,
  archetype: z.string(),                         // detected intersection of JD + profile
  keywordsToInject: z.array(z.string()),         // top 15 JD keywords ranked by importance
  proofPointsSelected: z.array(ProofPointSchema), // top 4-5 by relevance score
  angle: z.string(),                             // positioning narrative for this role
  tweakInstructions: z.string().nullable(),      // optional user input at CLI prompt
  interviewAdditions: z.array(z.string()),       // stories added during interview mode
  language: z.enum(['fr', 'en']),
  companyContext: z.enum(['startup', 'scaleup', 'enterprise', 'unknown']),
})

export type GenerationContext = z.infer<typeof GenerationContextSchema>

// ─────────────────────────────────────────────────────────────────────────────
// INTERVIEW — gap detection and Q&A result
// ─────────────────────────────────────────────────────────────────────────────

export const InterviewQuestionSchema = z.object({
  id: z.string(),
  gap: z.string(),                               // what requirement triggered this question
  question: z.string(),
  followUp: z.string().optional(),              // follow-up question if first answer is vague
  weight: z.number().min(1).max(5),              // importance based on JD emphasis
})

export const InterviewAnswerSchema = z.object({
  questionId: z.string(),
  answer: z.string(),
  disposition: z.enum(['permanent', 'temporary', 'skip']),
  proofPoint: ProofPointSchema.optional(),       // generated if disposition === 'permanent'
})

export type InterviewQuestion = z.infer<typeof InterviewQuestionSchema>
export type InterviewAnswer = z.infer<typeof InterviewAnswerSchema>

// ─────────────────────────────────────────────────────────────────────────────
// APPLICATION RECORD — one entry in tracker.json
// ─────────────────────────────────────────────────────────────────────────────

export const ApplicationStatusSchema = z.enum([
  'pending',
  'applied',
  'interviewing',
  'offer',
  'rejected',
  'skipped',
  'withdrawn',
])

export const ApplicationRecordSchema = z.object({
  id: z.string(),                                // "20260419-doctolib-frontend"
  company: z.string(),
  role: z.string(),
  archetype: z.string(),
  stack: z.array(z.string()),
  companyContext: z.string(),
  language: z.enum(['fr', 'en']),
  hash: z.string(),                              // JD hash — dedup key
  score: z.number(),
  grade: z.string(),
  recommendation: z.string(),
  atsScore: z.number(),
  status: ApplicationStatusSchema,
  appliedAt: z.string().nullable(),
  dir: z.string(),                               // "outputs/20260419-doctolib-frontend/"
  promptVersions: z.record(z.string()),          // { extract: "v1", cv: "v1"... }
  tweaked: z.boolean(),                          // did user manually edit HTML output?
  tweakNotes: z.string(),
  humanNotes: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const TrackerSchema = z.object({
  version: z.string(),
  applications: z.array(ApplicationRecordSchema),
})

export type ApplicationRecord = z.infer<typeof ApplicationRecordSchema>
export type ApplicationStatus = z.infer<typeof ApplicationStatusSchema>
export type Tracker = z.infer<typeof TrackerSchema>
