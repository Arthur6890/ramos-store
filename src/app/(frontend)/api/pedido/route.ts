import { checkBotId } from 'botid/server'
import { APIError } from 'payload'

import { getPayloadClient } from '@/lib/payload'

/**
 * The storefront's only way to create an Order Request. Payload's own REST/GraphQL create is
 * closed to anonymous users, so every order passes the bot check and the pricing hook.
 */
export async function POST(request: Request) {
  // BotID only runs on Vercel builds; same flag as src/instrumentation-client.ts so the client
  // never skips the challenge while the server still demands it.
  if (process.env.NEXT_PUBLIC_VERCEL_ENV) {
    const { isBot } = await checkBotId()
    if (isBot) return Response.json({ error: 'Pedido recusado.' }, { status: 403 })
  }

  const body = (await request.json().catch(() => null)) as { customerName?: unknown; items?: unknown } | null
  const customerName = typeof body?.customerName === 'string' ? body.customerName.trim() : ''
  if (!customerName) return Response.json({ error: 'Falta o seu nome.' }, { status: 400 })
  if (!Array.isArray(body?.items)) return Response.json({ error: 'A sacola está vazia.' }, { status: 400 })

  const payload = await getPayloadClient()
  try {
    // Only name and items are taken from the browser; prices, total and status come from the hook.
    const order = await payload.create({
      collection: 'order-requests',
      overrideAccess: false,
      data: { customerName, items: body.items } as never,
    })
    // The bag builds the WhatsApp message from these, so it matches what was saved.
    return Response.json(
      { id: order.id, totalPrice: order.totalPrice, prices: order.items.map((i) => i.priceAtOrder) },
      { status: 201 },
    )
  } catch (err) {
    if (err instanceof APIError && err.isPublic) {
      return Response.json({ error: err.message }, { status: err.status })
    }
    if (err instanceof Error && err.name === 'ValidationError') {
      return Response.json({ error: 'Algum dado do pedido não confere.' }, { status: 400 })
    }
    console.error('Falha ao criar Order Request:', err)
    return Response.json({ error: 'Não conseguimos registrar o pedido agora.' }, { status: 500 })
  }
}
