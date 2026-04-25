import { describe, it, expect } from 'vitest'
import {
  SearchSkillsInput,
  GetSkillDetailsInput,
  RecommendSkillsInput,
  AgentStatusInput,
  ListInstalledSkillsInput,
  ListSkillCategoriesInput,
} from '../src/types.js'

describe('SearchSkillsInput', () => {
  it('parses valid input', () => {
    expect(SearchSkillsInput.parse({ query: 'docker' })).toEqual({ query: 'docker', limit: 10 })
  })
  it('accepts optional category and limit', () => {
    const result = SearchSkillsInput.parse({ query: 'k8s', category: 'devops', limit: 5 })
    expect(result).toEqual({ query: 'k8s', category: 'devops', limit: 5 })
  })
  it('rejects missing query', () => {
    expect(() => SearchSkillsInput.parse({})).toThrow()
  })
  it('rejects limit out of range', () => {
    expect(() => SearchSkillsInput.parse({ query: 'x', limit: 100 })).toThrow()
  })
})

describe('GetSkillDetailsInput', () => {
  it('parses valid input', () => {
    expect(GetSkillDetailsInput.parse({ name: 'docker-compose' })).toEqual({ name: 'docker-compose' })
  })
  it('rejects missing name', () => {
    expect(() => GetSkillDetailsInput.parse({})).toThrow()
  })
})

describe('RecommendSkillsInput', () => {
  it('parses valid input with defaults', () => {
    expect(RecommendSkillsInput.parse({ task: 'deploy to k8s' })).toEqual({ task: 'deploy to k8s', limit: 5 })
  })
})

describe('AgentStatusInput', () => {
  it('parses empty input', () => {
    expect(AgentStatusInput.parse({})).toEqual({})
  })
  it('accepts valid gateway URL', () => {
    expect(AgentStatusInput.parse({ gatewayUrl: 'http://localhost:9999' })).toEqual({ gatewayUrl: 'http://localhost:9999' })
  })
  it('rejects invalid URL', () => {
    expect(() => AgentStatusInput.parse({ gatewayUrl: 'not-a-url' })).toThrow()
  })
})

describe('ListInstalledSkillsInput', () => {
  it('parses empty input', () => {
    expect(ListInstalledSkillsInput.parse({})).toEqual({})
  })
})

describe('ListSkillCategoriesInput', () => {
  it('parses empty input', () => {
    expect(ListSkillCategoriesInput.parse({})).toEqual({})
  })
})
