import { initBotId } from 'botid/client/core'

// BotID's challenge script is only served on Vercel; elsewhere (`next start`, CI) loading it
// fails and takes the order fetch down with it. The route checks the same flag, so both sides agree.
if (process.env.NEXT_PUBLIC_VERCEL_ENV) {
  // The bag posts orders here; BotID attaches its challenge headers so the route can check them.
  initBotId({
    protect: [{ path: '/api/pedido', method: 'POST' }],
  })
}
