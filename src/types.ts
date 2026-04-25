import { z } from 'zod'

// ── Skill data model ──

export interface Skill {
  name: string
  slug: string
  description: string
  category: string
  url: string
  installCommand: string
}

export interface SkillCategory {
  name: string
  slug: string
  count: number
}

export interface SkillRegistry {
  skills: Skill[]
  categories: SkillCategory[]
  totalCount: number
  lastUpdated: string
}

// ── Tool input schemas ──

export const SearchSkillsInput = z.object({
  query: z.string().describe('Search query (keyword or natural language)'),
  category: z.string().optional().describe('Filter by category slug'),
  limit: z.number().min(1).max(50).default(10).describe('Max results'),
})

export const GetSkillDetailsInput = z.object({
  name: z.string().describe('Skill name (case-insensitive, partial match supported)'),
})

export const ListSkillCategoriesInput = z.object({})

export const RecommendSkillsInput = z.object({
  task: z.string().describe('Describe what you want to accomplish'),
  limit: z.number().min(1).max(20).default(5).describe('Max recommendations'),
})

export const AgentStatusInput = z.object({
  gatewayUrl: z.string().url().optional().describe('Gateway URL (default: http://127.0.0.1:18789)'),
})

export const ListInstalledSkillsInput = z.object({
  gatewayUrl: z.string().url().optional().describe('Gateway URL (default: http://127.0.0.1:18789)'),
})

// ── Inferred types ──

export type SearchSkillsParams = z.infer<typeof SearchSkillsInput>
export type GetSkillDetailsParams = z.infer<typeof GetSkillDetailsInput>
export type RecommendSkillsParams = z.infer<typeof RecommendSkillsInput>
export type AgentStatusParams = z.infer<typeof AgentStatusInput>
export type ListInstalledSkillsParams = z.infer<typeof ListInstalledSkillsInput>
