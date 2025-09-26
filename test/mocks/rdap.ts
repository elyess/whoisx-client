import { vi } from 'vitest'

type FetchHandler = (input: string | URL, init?: RequestInit) => Promise<Response>

function guard(): Promise<Response> {
  return Promise.reject(new Error('Network disabled in tests. Use setFetchMock() / mockFetchMap().'))
}

export function installFetchGuard() {
  vi.stubGlobal('fetch', guard)
}

export function setFetchMock(handler: FetchHandler) {
  vi.stubGlobal('fetch', handler as any)
}

export function resetFetchMock() {
  vi.stubGlobal('fetch', guard)
}

export function mockFetchMap(map: Record<string, Response | { status?: number; headers?: Record<string, string>; body?: any }>) {
  setFetchMock(async (input: any) => {
    const url = typeof input === 'string' ? input : (input instanceof URL ? input.toString() : input?.url)
    const entry = map[url]
    if (!entry) throw new Error(`No RDAP mock for ${url}`)
    if (entry instanceof Response) return entry
    const { status = 200, headers = { 'content-type': 'application/json' }, body = {} } = entry
    const payload = typeof body === 'string' ? body : JSON.stringify(body)
    return new Response(payload, { status, headers })
  })
}