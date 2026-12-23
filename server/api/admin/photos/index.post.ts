import { readMultipartFormData } from 'h3'
import type { PhotoSlot } from '~~/shared/types'
import { createSitePhoto } from '../../../services/contentService'
import { requireAdmin } from '../../../utils/auth'
import { ValidationError, toH3Error } from '../../../utils/errors'
import { getDailyIpHash } from '../../../utils/request'
import { saveUploadedImage } from '../../../utils/upload'

export default defineEventHandler(async (event) => {
  try {
    const session = requireAdmin(event, true)
    const parts = await readMultipartFormData(event)
    if (!parts) throw new ValidationError('Aucun fichier reçu.')

    const filePart = parts.find((p) => p.name === 'file')
    if (!filePart || !filePart.data) throw new ValidationError('Sélectionne une photo.')

    const altText = parts.find((p) => p.name === 'altText')?.data?.toString('utf8').trim() || ''
    const rawSlot = parts.find((p) => p.name === 'slot')?.data?.toString('utf8') || 'gallery'
    const slot: PhotoSlot = rawSlot === 'hero' || rawSlot === 'about' ? rawSlot : 'gallery'
    const isPrimary = parts.find((p) => p.name === 'isPrimary')?.data?.toString('utf8') === 'true'
    const sortOrder = Number(parts.find((p) => p.name === 'sortOrder')?.data?.toString('utf8') || 0)

    if (altText.length < 2) throw new ValidationError('Le texte alternatif est requis.')

    const saved = await saveUploadedImage(filePart.data, filePart.type, 1600)
    const id = await createSitePhoto(
      {
        filename: saved.filename,
        altText,
        slot,
        isPrimary,
        width: saved.width,
        height: saved.height,
        sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      },
      session.userId,
      getDailyIpHash(event),
    )

    return { id, ...saved, altText, slot, isPrimary }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
