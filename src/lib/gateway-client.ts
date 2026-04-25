const DEFAULT_URL = 'http://127.0.0.1:18789'
const TIMEOUT_MS = 5_000

export interface GatewayStatus {
  healthy: boolean
  error?: string
  details?: Record<string, unknown>
}

export class GatewayClient {
  private baseUrl: string
  private token?: string

  constructor(opts?: { baseUrl?: string; token?: string }) {
    this.baseUrl = (opts?.baseUrl ?? DEFAULT_URL).replace(/\/$/, '')
    this.token = opts?.token
  }

  private headers(): Record<string, string> {
    const h: Record<string, string> = { 'Content-Type': 'application/json' }
    if (this.token) h['Authorization'] = `Bearer ${this.token}`
    return h
  }

  async healthCheck(): Promise<GatewayStatus> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/health`, {
        headers: this.headers(),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!res.ok) return { healthy: false, error: `HTTP ${res.status}` }
      const data = await res.json() as Record<string, unknown>
      return { healthy: true, details: data }
    } catch (err) {
      return { healthy: false, error: err instanceof Error ? err.message : 'Unknown error' }
    }
  }

  async listSkills(): Promise<{ skills: Array<Record<string, unknown>>; error?: string }> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/skills`, {
        headers: this.headers(),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!res.ok) return { skills: [], error: `HTTP ${res.status}` }
      const data = await res.json()
      return { skills: Array.isArray(data) ? data : (data as Record<string, unknown>).skills as Array<Record<string, unknown>> ?? [] }
    } catch (err) {
      return { skills: [], error: err instanceof Error ? err.message : 'Unknown error' }
    }
  }
}
