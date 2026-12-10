import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'

const BASE = 'http://localhost:3000'

test.describe('Loja', () => {
  test('a home mostra a chamada e leva ao catálogo', async ({ page }) => {
    await page.goto(BASE)
    // The blue plate is aria-hidden, so the accessible name is the headline once.
    await expect(page.getByRole('heading', { level: 1, name: /vista\s+o seu\s+time/i })).toBeVisible()
    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Catálogo' }).click()
    await expect(page).toHaveURL(`${BASE}/catalogo`)
    await expect(page.getByText(/camisas?( · página| com|$)/).first()).toBeVisible()
  })

  test('catálogo → camisa → sacola → WhatsApp, com o pedido salvo pelo servidor', async ({ page }) => {
    const customerName = `E2E ${Date.now()}`
    // The bag ends by opening WhatsApp; answer it here instead of leaving the test machine.
    await page.route(/https:\/\/(wa\.me|api\.whatsapp\.com)\/.*/, (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<p>WhatsApp</p>' }),
    )

    // The seed jersey always has sizes; a real catalog's first card may not.
    const payload = await getPayload({ config })
    const { docs: withSizes } = await payload.find({
      collection: 'jerseys',
      where: { sizes: { exists: true } },
      sort: ['-season', 'name'],
      limit: 1,
      depth: 0,
    })
    const jerseyId = withSizes[0].id

    await page.goto(`${BASE}/catalogo`)
    await page.locator(`a[href="/jerseys/${jerseyId}"]`).first().click()
    await expect(page).toHaveURL(`${BASE}/jerseys/${jerseyId}`)

    await page.getByRole('button', { name: 'Pôr na sacola' }).click()
    await expect(page.locator('#erro-tamanho')).toHaveText(/escolha um tamanho/i)

    await page.locator('input[name="tamanho"]').first().check({ force: true })
    await page.getByRole('checkbox', { name: /^Patch/ }).check({ force: true })
    await expect(page.getByText(/com as opções/i)).toBeVisible()
    await page.getByRole('button', { name: 'Pôr na sacola' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Na sacola' })).toContainText('Patch')

    await page.getByRole('link', { name: 'Ver sacola e fechar pedido' }).click()
    await expect(page).toHaveURL(`${BASE}/carrinho`)
    await expect(page.getByText('Patch', { exact: true })).toBeVisible()

    await page.getByLabel('Seu nome').fill(customerName)
    await page.getByRole('button', { name: 'Fechar pedido no WhatsApp' }).click()
    await page.waitForURL(/(wa\.me|api\.whatsapp\.com)/)

    const text = new URL(page.url()).searchParams.get('text') ?? ''
    expect(text).toContain(customerName)
    expect(text).toContain('+ Patch')

    const jersey = await payload.findByID({ collection: 'jerseys', id: jerseyId, depth: 0 })
    const { docs } = await payload.find({
      collection: 'order-requests',
      where: { customerName: { equals: customerName } },
      depth: 0,
    })
    try {
      expect(docs).toHaveLength(1)
      expect(docs[0].items[0].patch).toBe(true)
      expect(docs[0].items[0].priceAtOrder).toBe(jersey.price + 15)
      expect(docs[0].totalPrice).toBe(jersey.price + 15)
    } finally {
      await payload.delete({ collection: 'order-requests', where: { customerName: { equals: customerName } } })
    }
  })
})
