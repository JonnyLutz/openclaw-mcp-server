import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import type { Skill, SkillCategory, SkillRegistry } from '../types.js'

let _registry: SkillRegistry | null = null
let _bySlug: Map<string, Skill> | null = null
let _byCategory: Map<string, Skill[]> | null = null

export function loadRegistry(): SkillRegistry {
  if (_registry) return _registry
  const path = fileURLToPath(new URL('./skills.json', import.meta.url))
  _registry = JSON.parse(readFileSync(path, 'utf-8')) as SkillRegistry
  return _registry
}

export function getSkillBySlug(slug: string): Skill | undefined {
  if (!_bySlug) {
    const { skills } = loadRegistry()
    _bySlug = new Map(skills.map((s) => [s.slug, s]))
  }
  return _bySlug.get(slug)
}

export function getSkillsByCategory(categorySlug: string): Skill[] {
  if (!_byCategory) {
    const { skills } = loadRegistry()
    _byCategory = new Map<string, Skill[]>()
    for (const s of skills) {
      const list = _byCategory.get(s.category) ?? []
      list.push(s)
      _byCategory.set(s.category, list)
    }
  }
  return _byCategory.get(categorySlug) ?? []
}

export function findSkill(name: string): Skill | undefined {
  const { skills } = loadRegistry()
  const lower = name.toLowerCase()
  return (
    skills.find((s) => s.name.toLowerCase() === lower) ??
    skills.find((s) => s.slug === lower) ??
    skills.find((s) => s.name.toLowerCase().includes(lower))
  )
}

export function getCategories(): SkillCategory[] {
  return loadRegistry().categories
}
