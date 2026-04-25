import type { Skill } from '../types.js'

const STOP_WORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with','by','is','it','as','be','this','that',
  'from','are','was','were','been','has','have','had','do','does','did','will','would','can','could','should',
  'not','no','so','if','then','than','into','your','you','we','they','its','all','any','each','every','more',
])

function tokenize(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter((t) => t.length > 1 && !STOP_WORDS.has(t))
}

interface DocEntry { skill: Skill; tokens: string[]; norm: number }

export class SearchEngine {
  private docs: DocEntry[] = []
  private idf = new Map<string, number>()

  constructor(skills: Skill[]) {
    // Build document entries
    this.docs = skills.map((skill) => {
      const tokens = tokenize(`${skill.name} ${skill.description} ${skill.category}`)
      return { skill, tokens, norm: 0 }
    })

    // Compute IDF
    const df = new Map<string, number>()
    for (const doc of this.docs) {
      const seen = new Set(doc.tokens)
      for (const t of seen) df.set(t, (df.get(t) ?? 0) + 1)
    }
    const N = this.docs.length
    for (const [term, count] of df) {
      this.idf.set(term, Math.log(N / count))
    }

    // Precompute doc norms
    for (const doc of this.docs) {
      const tf = this.termFreq(doc.tokens)
      let sum = 0
      for (const [term, freq] of tf) {
        const w = freq * (this.idf.get(term) ?? 0)
        sum += w * w
      }
      doc.norm = Math.sqrt(sum)
    }
  }

  private termFreq(tokens: string[]): Map<string, number> {
    const tf = new Map<string, number>()
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1)
    return tf
  }

  search(query: string, opts?: { category?: string; limit?: number }): Skill[] {
    const qTokens = tokenize(query)
    if (qTokens.length === 0) return []

    const qTf = this.termFreq(qTokens)
    let qNorm = 0
    for (const [term, freq] of qTf) {
      const w = freq * (this.idf.get(term) ?? 0)
      qNorm += w * w
    }
    qNorm = Math.sqrt(qNorm)
    if (qNorm === 0) return []

    const limit = opts?.limit ?? 10
    const scored: Array<{ skill: Skill; score: number }> = []

    for (const doc of this.docs) {
      if (opts?.category && doc.skill.category !== opts.category) continue
      if (doc.norm === 0) continue

      const docTf = this.termFreq(doc.tokens)
      let dot = 0
      for (const [term, qFreq] of qTf) {
        const dFreq = docTf.get(term) ?? 0
        if (dFreq === 0) continue
        const idf = this.idf.get(term) ?? 0
        dot += qFreq * idf * dFreq * idf
      }
      if (dot === 0) continue

      scored.push({ skill: doc.skill, score: dot / (qNorm * doc.norm) })
    }

    return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.skill)
  }
}
