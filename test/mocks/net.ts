import { vi } from 'vitest'

export type SocketScriptEntry = {
  response?: string | Buffer | (string | Buffer)[]
  chunks?: number | number[]        // optional forced chunk sizes
  delayMs?: number | number[]       // optional inter-chunk delays
  error?: Error                     // if set, emit error immediately
}
export type SocketScript = {
  // key format: 'host:port' (e.g., 'whois.verisign-grs.com:43')
  [endpoint: string]: SocketScriptEntry
}

declare global {
   
  var __NET_SOCKET_SCRIPT__: SocketScript | undefined
}

export function setNetScript(script: SocketScript) {
  ;(globalThis as any).__NET_SOCKET_SCRIPT__ = script
}
export function resetNetScript() {
  ;(globalThis as any).__NET_SOCKET_SCRIPT__ = undefined
}

export function installNetAutoMock() {
  vi.mock('node:net', () => {
    const { EventEmitter } = require('node:events')

    class MockSocket extends EventEmitter {
      writable = true
      readable = true
      destroyed = false
      localAddress = '127.0.0.1'
      localPort = 0
      remoteAddress?: string
      remotePort?: number

      setNoDelay() { return this }
      setEncoding() { return this }
      setKeepAlive() { return this }
      setTimeout() { return this }
      pause() { return this }
      resume() { return this }
      ref() { return this }
      unref() { return this }
      address() { return { address: this.localAddress, port: this.localPort, family: 'IPv4' as const } }

      end() { this['emit']('end'); return this }
      write(_chunk: any) { return true }

      connect(...args: any[]) {
        let port = 43
        let host = 'localhost'
        let cb: (() => void) | undefined

        if (typeof args[0] === 'object') {
          port = args[0].port ?? port
          host = args[0].host ?? host
          cb = args[1]
        } else {
          port = args[0]
          host = args[1]
          cb = args[2]
        }

        this.remoteAddress = host
        this.remotePort = port

        cb?.()
        this['emit']('connect')

        const key = `${host}:${port}`
        const script = (globalThis as any).__NET_SOCKET_SCRIPT__ as SocketScript | undefined
        const entry = script?.[key]

        queueMicrotask(() => {
          if (!entry) {
            this['emit']('error', new Error(`No net mock script for ${key}`))
            this.destroyed = true
            return
          }
          if (entry.error) {
            this['emit']('error', entry.error)
            this.destroyed = true
            return
          }

          const chunksArr: (string | Buffer)[] = Array.isArray(entry.response) ? entry.response : [entry.response ?? '']
          const delays: number[] = Array.isArray(entry.delayMs) ? entry.delayMs : (entry.delayMs != null ? [entry.delayMs] : [])
          const forcedChunks: number[] = Array.isArray(entry.chunks) ? entry.chunks : (entry.chunks != null ? [entry.chunks] : [])

          let chunkIndex = 0

          const pushNext = () => {
            if (chunkIndex >= chunksArr.length) {
              this['emit']('end')
              return
            }

            const raw = chunksArr[chunkIndex]
            const bytes = typeof raw === 'string' ? Buffer.from(raw, 'utf8') : Buffer.from(raw || '')
            const size = forcedChunks[chunkIndex] ?? bytes.length
            const curr = bytes.subarray(0, size)
            const rest = bytes.subarray(size)

            this['emit']('data', curr)

            if (rest.length > 0) {
              chunksArr[chunkIndex] = rest
            } else {
              chunkIndex++
            }

            const delay = delays[chunkIndex] ?? 0
            setTimeout(pushNext, delay)
          }

          pushNext()
        })

        return this
      }

      destroy(err?: Error) {
        if (err) this['emit']('error', err)
        this.destroyed = true
      }
    }

    function createConnection(...args: any[]) {
      const s = new MockSocket()
      s.connect(...args)
      return s
    }

    const isIPv4 = (input: string) => /^[\d.]+$/.test(input)
    const isIPv6 = (input: string) => input.includes(':')
    const isIP = (input: string) => isIPv4(input) ? 4 : (isIPv6(input) ? 6 : 0)

    return {
      Socket: MockSocket,
      createConnection,
      connect: createConnection,
      isIP,
      isIPv4,
      isIPv6,
    }
  })

  // Match import style without node: prefix
  vi.mock('net', () => require('node:net'))
}