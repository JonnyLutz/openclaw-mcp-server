import { describe, it, expect, beforeAll, vi } from 'vitest'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { createServer } from '../src/server.js'

let client: Client

beforeAll(async () => {
  const server = createServer()
  client = new Client({ name: 'test-client', version: '1.0.0' })
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  await Promise.all([client.connect(clientTransport), server.connect(serverTransport)])
})

async function callTool(name: string, args: Record<string, unknown> = {}) {
  const result = await client.callTool({ name, arguments: args })
  const text = (result.content as Array<{ type: string; text: string }>)[0].text
  return { parsed: JSON.parse(text), isError: result.isError }
}

describe('list_skill_categories', () => {
  it('returns categories with counts', async () => {
    const { parsed } = await callTool('list_skill_categories')
    expect(parsed.categories.length).toBeGreaterThan(20)
    expect(parsed.totalSkills).toBeGreaterThan(4000)
    expect(parsed.categories[0]).toHaveProperty('name')
    expect(parsed.categories[0]).toHaveProperty('count')
  })
})

describe('get_skill_details', () => {
  it('returns skill details for a valid name', async () => {
    const { parsed } = await callTool('get_skill_details', { name: 'docker' })
    expect(parsed.name.toLowerCase()).toContain('docker')
    expect(parsed.installCommand).toContain('clawhub install')
  })

  it('returns error for unknown skill', async () => {
    const result = await client.callTool({ name: 'get_skill_details', arguments: { name: 'zzz-nonexistent-xyz' } })
    expect(result.isError).toBe(true)
  })
})

describe('search_skills', () => {
  it('returns ranked results', async () => {
    const { parsed } = await callTool('search_skills', { query: 'kubernetes deployment' })
    expect(parsed.results.length).toBeGreaterThan(0)
    expect(parsed.results[0]).toHaveProperty('name')
    expect(parsed.results[0]).toHaveProperty('install')
  })

  it('respects limit', async () => {
    const { parsed } = await callTool('search_skills', { query: 'docker', limit: 3 })
    expect(parsed.results.length).toBeLessThanOrEqual(3)
  })

  it('filters by category', async () => {
    const { parsed } = await callTool('search_skills', { query: 'deploy', category: 'devops-and-cloud' })
    for (const r of parsed.results) {
      expect(r.category).toBe('devops-and-cloud')
    }
  })
})

describe('recommend_skills', () => {
  it('returns recommendations for a task', async () => {
    const { parsed } = await callTool('recommend_skills', { task: 'automate browser testing with puppeteer' })
    expect(parsed.recommendations.length).toBeGreaterThan(0)
    expect(parsed.task).toBe('automate browser testing with puppeteer')
  })
})

describe('agent_status', () => {
  it('returns unhealthy when no agent is running', async () => {
    const { parsed } = await callTool('agent_status')
    expect(parsed.healthy).toBe(false)
    expect(parsed.error).toBeTruthy()
  })
})

describe('list_installed_skills', () => {
  it('returns error hint when agent not running', async () => {
    const { parsed } = await callTool('list_installed_skills')
    expect(parsed.error).toBeTruthy()
    expect(parsed.hint).toContain('OpenClaw')
  })
})
