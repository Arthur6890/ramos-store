import type { Config, Field } from 'payload'
import { describe, expect, it } from 'vitest'

import { Media } from '@/collections/Media'
import { mediaStorage } from '@/lib/media-storage'

const FILE = 'camisa azul-1.jpg'
const TOKEN = 'vercel_blob_rw_abc123_naoehsegredo'

async function mediaWith(token: string | undefined) {
  let config = { collections: [Media] } as unknown as Config
  for (const plugin of mediaStorage(token)) config = await plugin(config)

  return config.collections!.find((c) => c.slug === 'media')!
}

async function readUrl(token: string | undefined) {
  const media = await mediaWith(token)
  const field = media.fields.find((f: Field) => 'name' in f && f.name === 'url') as
    | { hooks?: { afterRead?: ((args: unknown) => unknown)[] } }
    | undefined

  let value: unknown = `/api/media/file/${encodeURIComponent(FILE)}`
  for (const hook of field?.hooks?.afterRead ?? []) {
    value = await hook({ data: { filename: FILE }, value })
  }
  return value
}

describe('mediaStorage', () => {
  it('serve a imagem direto do Blob, sem passar pela rota do Payload', async () => {
    expect(await readUrl(TOKEN)).toBe(
      'https://abc123.public.blob.vercel-storage.com/camisa%20azul-1.jpg',
    )
  })

  it('mantém a rota antiga no ar para sacolas já salvas no navegador', async () => {
    const { upload } = await mediaWith(TOKEN)
    expect(typeof upload === 'object' && upload.handlers).toHaveLength(1)
  })

  it('sem token, mantém a rota local do Payload', async () => {
    expect(await readUrl(undefined)).toBe('/api/media/file/camisa%20azul-1.jpg')
  })
})
