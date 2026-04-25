import { describe, it, expect, beforeAll } from 'vitest'
import { SearchEngine } from '../src/lib/search-engine.js'
import { loadRegistry } from '../src/data/loader.js'
import type { Skill } from '../src/types.js'

let engine: SearchEngine

beforeAll(() => {
  const { skills } = loadRegistry()
  engine = new SearchEngine(skills)
})

describe('SearchEngine', () => {
  it('returns results for a keyword query', () => {
    const results = engine.search('docker')
    expect(results.length).toBeGreaterThan(0)
    expect(results.some((s) => s.name.toLowerCase().includes('docker'))).toBe(true)
  })

  it('respects limit', () => {
    const results = engine.search('kubernetes', { limit: 3 })
    expect(results.length).toBeLessThanOrEqual(3)
  })

  it('filters by category', () => {
    const results = engine.search('deploy', { category: 'devops-and-cloud' })
    for (const s of results) {
      expect(s.category).toBe('devops-and-cloud')
    }
  })

  it('returns empty for nonsense query', () => {
    expect(engine.search('xyzzyplugh123')).toEqual([])
  })

  it('returns empty for empty query', () => {
    expect(engine.search('')).toEqual([])
  })

  it('handles natural language task descriptions', () => {
    const results = engine.search('I need to automate browser testing')
    expect(results.length).toBeGreaterThan(0)
  })

  it('works with a minimal dataset', () => {
    const skills: Skill[] = [
      { name: 'foo', slug: 'foo', description: 'A foo tool', category: 'test', url: 'http://x', installCommand: 'clawhub install foo' },
      { name: 'bar', slug: 'bar', description: 'A bar tool', category: 'test', url: 'http://x', installCommand: 'clawhub install bar' },
    ]
    const small = new SearchEngine(skills)
    expect(small.search('foo')).toHaveLength(1)
    expect(small.search('foo')[0].name).toBe('foo')
  })
})
