import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { basename } from 'node:path'
import { getRouterParam, send, sendStream, setResponseHeaders } from 'h3'
import { findMediaBlobByFilename } from '../../repositories/mediaRepository'
import { NotFoundError, toH3Error } from '../../utils/errors'
import { resolveMediaPath } from '../../utils/upload'

const SAFE_FILENAME_RE = /^[a-f0-9-]{20,64}\.webp$/i

export default defineEventHandler(async (event) => {
  try {
    const rawName = getRouterParam(event, 'filename') || ''
    const filename = basename(rawName)
    if (!SAFE_FILENAME_RE.test(filename)) {
      throw new NotFoundError('Fichier introuvable.')
    }

    const blob = await findMediaBlobByFilename(filename)
    if (blob) {
      setResponseHeaders(event, {
        'Content-Type': blob.mimeType || 'image/webp',
        'Content-Length': String(blob.data.byteLength),
        'Cache-Control': 'public, max-age=31536000, immutable',
      })
      return send(event, blob.data)
    }

    const filePath = resolveMediaPath(filename)
    if (!filePath) throw new NotFoundError('Fichier introuvable.')

    await stat(filePath)
    setResponseHeaders(event, {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
    })
    return sendStream(event, createReadStream(filePath))
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      throw toH3Error(event, new NotFoundError('Fichier introuvable.'))
    }
    throw toH3Error(event, err)
  }
})
