import { Forbidden, getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'

// A visitor without login, as the public REST/GraphQL API sees them.
const visitor = { overrideAccess: false } as const

let payload: Payload

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

describe('acesso de um visitante sem login', () => {
  it.each(['jerseys', 'clubs', 'testimonials', 'media'] as const)('lê %s', async (collection) => {
    await expect(payload.find({ collection, limit: 1, ...visitor })).resolves.toBeDefined()
  })

  it.each(['order-requests', 'users'] as const)('não lê %s', async (collection) => {
    await expect(payload.find({ collection, limit: 1, ...visitor })).rejects.toBeInstanceOf(Forbidden)
  })

  it.each(['jerseys', 'clubs', 'testimonials', 'media', 'order-requests', 'users'] as const)(
    'não edita nem apaga %s',
    async (collection) => {
      // Matches nothing: access is checked before the query, and a broken rule can't touch real rows.
      const where = { id: { equals: -1 } }
      await expect(payload.update({ collection, where, data: {}, ...visitor })).rejects.toBeInstanceOf(
        Forbidden,
      )
      await expect(payload.delete({ collection, where, ...visitor })).rejects.toBeInstanceOf(Forbidden)
    },
  )

  it.each(['jerseys', 'clubs', 'testimonials', 'users'] as const)('não cria %s', async (collection) => {
    await expect(payload.create({ collection, data: {} as never, ...visitor })).rejects.toBeInstanceOf(
      Forbidden,
    )
  })
})
