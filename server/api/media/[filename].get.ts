import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { getRouterParam, sendStream, setResponseHeaders } from 'h3'
import { NotFoundError, toH3Error } from '../../utils/errors'
import { resolveMediaPath } from '../../utils/upload'

export default defineEventHandler(async (event) => {
  try {
    const filename = getRouterParam(event, 'filename') || ''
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
