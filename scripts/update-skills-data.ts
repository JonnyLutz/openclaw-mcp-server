import type { Skill, SkillCategory, SkillRegistry } from '../src/types.js'

const BASE = 'https://raw.githubusercontent.com/JonnyLutz/awesome-openclaw-skills/main'

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function parseSkillLine(line: string, category: string): Skill | null {
  const match = line.match(/^-\s+\[([^\]]+)\]\(([^)]+)\)\s*-\s*(.+)$/)
  if (!match) return null
  const [, name, url, description] = match
  const slug = slugify(name)
  return { name, slug, description: description.trim(), category, url, installCommand: `clawhub install ${slug}` }
}

async function fetchCategoryList(): Promise<string[]> {
  const res = await fetch(`https://api.github.com/repos/JonnyLutz/awesome-openclaw-skills/contents/categories`)
  const files = (await res.json()) as Array<{ name: string }>
  return files.map((f) => f.name).filter((n) => n.endsWith('.md'))
}

async function parseCategory(filename: string): Promise<{ name: string; skills: Skill[] }> {
  const res = await fetch(`${BASE}/categories/${filename}`)
  const text = await res.text()
  const lines = text.split('\n')

  // Category name from first heading
  const heading = lines.find((l) => l.startsWith('# '))
  const categoryName = heading?.replace(/^#\s+/, '').trim() ?? filename.replace('.md', '')
  const categorySlug = slugify(categoryName)

  const skills: Skill[] = []
  for (const line of lines) {
    const skill = parseSkillLine(line, categorySlug)
    if (skill) skills.push(skill)
  }
  return { name: categoryName, skills }
}

async function main() {
  console.log('Fetching category list...')
  const files = await fetchCategoryList()
  console.log(`Found ${files.length} categories`)

  const allSkills: Skill[] = []
  const categories: SkillCategory[] = []

  for (const file of files) {
    const { name, skills } = await parseCategory(file)
    allSkills.push(...skills)
    categories.push({ name, slug: slugify(name), count: skills.length })
    console.log(`  ${name}: ${skills.length} skills`)
  }

  const registry: SkillRegistry = {
    skills: allSkills,
    categories: categories.sort((a, b) => b.count - a.count),
    totalCount: allSkills.length,
    lastUpdated: new Date().toISOString(),
  }

  const outPath = new URL('../src/data/skills.json', import.meta.url)
  const { writeFileSync } = await import('fs')
  const { fileURLToPath } = await import('url')
  writeFileSync(fileURLToPath(outPath), JSON.stringify(registry, null, 2))
  console.log(`\nWrote ${registry.totalCount} skills to src/data/skills.json`)
}

main().catch((err) => { console.error(err); process.exit(1) })
