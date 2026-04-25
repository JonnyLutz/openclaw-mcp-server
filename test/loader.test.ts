import { describe, it, expect } from 'vitest'
import { loadRegistry, findSkill, getCategories, getSkillsByCategory } from '../src/data/loader.js'

describe('loader', () => {
  it('loads the skill registry', () => {
    const reg = loadRegistry()
    expect(reg.totalCount).toBeGreaterThan(4000)
    expect(reg.skills.length).toBe(reg.totalCount)
    expect(reg.categories.length).toBeGreaterThan(20)
    expect(reg.lastUpdated).toBeTruthy()
  })

  it('every skill has required fields', () => {
    const { skills } = loadRegistry()
    for (const s of skills.slice(0, 50)) {
      expect(s.name).toBeTruthy()
      expect(s.slug).toBeTruthy()
      expect(s.description).toBeTruthy()
      expect(s.category).toBeTruthy()
      expect(s.url).toContain('http')
      expect(s.installCommand).toContain('clawhub install')
    }
  })

  it('getCategories returns sorted by count descending', () => {
    const cats = getCategories()
    for (let i = 1; i < cats.length; i++) {
      expect(cats[i - 1].count).toBeGreaterThanOrEqual(cats[i].count)
    }
  })

  it('findSkill matches exact name (case-insensitive)', () => {
    const { skills } = loadRegistry()
    const first = skills[0]
    const found = findSkill(first.name.toUpperCase())
    expect(found?.slug).toBe(first.slug)
  })

  it('findSkill matches partial name', () => {
    const found = findSkill('docker')
    expect(found).toBeDefined()
    expect(found!.name.toLowerCase()).toContain('docker')
  })

  it('findSkill returns undefined for unknown', () => {
    expect(findSkill('zzz-nonexistent-skill-xyz')).toBeUndefined()
  })

  it('getSkillsByCategory returns skills for a valid category', () => {
    const cats = getCategories()
    const skills = getSkillsByCategory(cats[0].slug)
    expect(skills.length).toBe(cats[0].count)
  })

  it('getSkillsByCategory returns empty for unknown category', () => {
    expect(getSkillsByCategory('nonexistent')).toEqual([])
  })
})
