import { afterEach, beforeAll, vi } from 'vitest'

import { installNetAutoMock, resetNetScript } from './mocks/net.js'
import { installFetchGuard, resetFetchMock } from './mocks/rdap.js'

beforeAll(() => {
  installNetAutoMock()
  installFetchGuard()
})

afterEach(() => {
  // reset network scripts and fetch mocks between tests
  resetNetScript()
  resetFetchMock()
  vi.restoreAllMocks()
})