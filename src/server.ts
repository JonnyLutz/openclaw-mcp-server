import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { loadRegistry, findSkill, getCategories, getSkillsByCategory } from './data/loader.js'
import { SearchEngine } from './lib/search-engine.js'
import { GatewayClient } from './lib/gateway-client.js'
import {
  SearchSkillsInput,
  GetSkillDetailsInput,
  ListSkillCategoriesInput,
  RecommendSkillsInput,
  AgentStatusInput,
  ListInstalledSkillsInput,
} from './types.js'

function json(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] }
}

export function createServer() {
  const server = new McpServer({ name: 'openclaw-mcp-server', version: '0.1.0' })
  const registry = loadRegistry()
  const engine = new SearchEngine(registry.skills)

  server.tool('list_skill_categories', 'List all OpenClaw skill categories with counts', ListSkillCategoriesInput.shape, async () => {
    return json({ categories: getCategories(), totalSkills: registry.totalCount })
  })

  server.tool('get_skill_details', 'Get full details for a specific OpenClaw skill', GetSkillDetailsInput.shape, async ({ name }) => {
    const skill = findSkill(name)
    if (!skill) return { content: [{ type: 'text', text: `Skill "${name}" not found. Try search_skills to find it.` }], isError: true }
    return json(skill)
  })

  server.tool('search_skills', 'Search OpenClaw skills by keyword or natural language', SearchSkillsInput.shape, async ({ query, category, limit }) => {
    const results = engine.search(query, { category, limit })
    return json({ query, count: results.length, results: results.map((s) => ({ name: s.name, description: s.description, category: s.category, install: s.installCommand })) })
  })

  server.tool('recommend_skills', 'Recommend OpenClaw skills for a given task', RecommendSkillsInput.shape, async ({ task, limit }) => {
    const results = engine.search(task, { limit })
    return json({ task, recommendations: results.map((s) => ({ name: s.name, description: s.description, category: s.category, install: s.installCommand })) })
  })

  server.tool('agent_status', 'Check if a local OpenClaw agent is running', AgentStatusInput.shape, async ({ gatewayUrl }) => {
    const client = new GatewayClient({ baseUrl: gatewayUrl })
    const status = await client.healthCheck()
    return json(status)
  })

  server.tool('list_installed_skills', 'List skills installed on the local OpenClaw agent', ListInstalledSkillsInput.shape, async ({ gatewayUrl }) => {
    const client = new GatewayClient({ baseUrl: gatewayUrl })
    const result = await client.listSkills()
    if (result.error) return json({ installed: [], error: result.error, hint: 'Is your OpenClaw agent running? Start it with: openclaw' })
    return json({ installed: result.skills, count: result.skills.length })
  })

  return server
}
