import { initBotId } from 'botid/client/core'

// The bag posts orders here; BotID attaches its challenge headers so the route can check them.
initBotId({
  protect: [{ path: '/api/pedido', method: 'POST' }],
})
