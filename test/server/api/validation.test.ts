// @vitest-environment node
//
// Checks that the API routes answer 400 (not 500) when the request body fails
// validation. The handlers rely on Nitro auto-imports, stubbed here with their
// h3 equivalents so the routes can run without booting Nuxt. The session
// config is mocked because it reads Nitro's runtime config.
import { beforeAll, describe, expect, it, vi } from 'vitest'
import * as h3 from 'h3'
import type { EventHandler } from 'h3'

vi.mock('~/server/utils/session-config', () => ({
  default: () => ({
    password: 'test-session-password-at-least-32-chars',
    name: 'session',
  }),
}))

let updateTheme: EventHandler
let updateSession: EventHandler

beforeAll(async () => {
  vi.stubGlobal('defineEventHandler', h3.defineEventHandler)
  vi.stubGlobal('readValidatedBody', h3.readValidatedBody)
  vi.stubGlobal('getSession', h3.getSession)

  updateTheme = (await import('~/server/api/update-theme.put')).default
  updateSession = (await import('~/server/api/update-session.put')).default
})

function put(handler: EventHandler, body: string) {
  // preemptive, like Nitro: a handler returning nothing answers 204, not 404
  const router = h3.createRouter({ preemptive: true }).put('/', handler)
  const app = h3.createApp().use(router)
  return h3.toWebHandler(app)(
    new Request('http://localhost/', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body,
    }),
  )
}

describe('PUT /api/update-theme', () => {
  it('answers 204 for a valid body', async () => {
    const res = await put(
      updateTheme,
      JSON.stringify({ selected: 'dark', applied: 'dark' }),
    )
    expect(res.status).toBe(204)
  })

  it('answers 400 when a field is missing', async () => {
    const res = await put(updateTheme, JSON.stringify({ selected: 'dark' }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.statusMessage).toBe('Validation Error')
    expect(json.data.issues[0].path).toEqual(['applied'])
  })

  it('answers 400 when the body is not JSON', async () => {
    const res = await put(updateTheme, 'not json')
    expect(res.status).toBe(400)
  })
})

describe('PUT /api/update-session', () => {
  it('answers 204 for a valid body', async () => {
    const res = await put(updateSession, JSON.stringify({ useRegExp: true }))
    expect(res.status).toBe(204)
  })

  it('answers 400 when a field has the wrong type', async () => {
    const res = await put(updateSession, JSON.stringify({ useRegExp: 'yes' }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.statusMessage).toBe('Validation Error')
    expect(json.data.issues[0].path).toEqual(['useRegExp'])
  })
})
