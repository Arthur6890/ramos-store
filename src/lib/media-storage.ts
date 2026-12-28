import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import type { Plugin } from 'payload'

/**
 * Vercel's filesystem is ephemeral in production, so Jersey images need cloud storage
 * there. Locally (no token set) uploads fall back to disk.
 *
 * Images are public (ADR-0007), so pages link straight to the Blob CDN. Going through
 * Payload's /api/media/file route costs an extra `head()` per cache miss, and Blob is cut
 * off for 30 days when the Hobby plan's operations run out.
 *
 * `generateFileURL` rather than `disablePayloadAccessControl`: the latter also removes that
 * route, which bags saved in the browser still point to, and turns off Payload's safe fetch.
 */
export function mediaStorage(token: string | undefined): Plugin[] {
  if (!token) return []

  // Same rule the plugin uses to find the store; it throws on a malformed token.
  const storeId = token.match(/^vercel_blob_rw_([a-z\d]+)_[a-z\d]+$/i)?.[1]?.toLowerCase()

  return [
    vercelBlobStorage({
      collections: {
        media: {
          generateFileURL: ({ filename }) =>
            `https://${storeId}.public.blob.vercel-storage.com/${encodeURIComponent(filename)}`,
        },
      },
      token,
    }),
  ]
}
