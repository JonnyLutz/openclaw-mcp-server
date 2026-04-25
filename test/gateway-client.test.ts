import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GatewayClient } from '../src/lib/gateway-client.js'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

beforeEach(() => { mockFetch.mockReset() })

describe('GatewayClient', () => {
  describe('healthCheck', () => {
    it('returns healthy when gateway responds 200', async () => {
      mockFetch.mockResolvedValue({ ok: true, json: async () => ({ status: 'ok' }) })
      const client = new GatewayClient()
      const result = await client.healthCheck()
      expect(result).toEqual({ healthy: true, details: { status: 'ok' } })
    })

    it('returns unhealthy on HTTP error', async () => {
      mockFetch.mockResolvedValue({ ok: false, status: 401 })
      const result = await new GatewayClient().healthCheck()
      expect(result).toEqual({ healthy: false, error: 'HTTP 401' })
    })

    it('returns unhealthy on connection refused', async () => {
      mockFetch.mockRejectedValue(new Error('fetch failed'))
      const result = await new GatewayClient().healthCheck()
      expect(result.healthy).toBe(false)
      expect(result.error).toContain('fetch failed')
    })
  })

  describe('listSkills', () => {
    it('returns skills array', async () => {
      mockFetch.mockResolvedValue({ ok: true, json: async () => [{ name: 'git' }] })
      const result = await new GatewayClient().listSkills()
      expect(result.skills).toEqual([{ name: 'git' }])
    })

    it('returns empty on error', async () => {
      mockFetch.mockRejectedValue(new Error('connection refused'))
      const result = await new GatewayClient().listSkills()
      expect(result.skills).toEqual([])
      expect(result.error).toContain('connection refused')
    })
  })

  it('sends auth header when token provided', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({}) })
    await new GatewayClient({ token: 'secret' }).healthCheck()
    expect(mockFetch.mock.calls[0][1].headers['Authorization']).toBe('Bearer secret')
  })
})
