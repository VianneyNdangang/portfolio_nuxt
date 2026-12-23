import { getRouterParam, readMultipartFormData } from 'h3'
import { addProjectImage } from '../../../../services/projectService'
import { requireAdmin } from '../../../../utils/auth'
import { ValidationError, toH3Error } from '../../../../utils/errors'
import { getDailyIpHash } from '../../../../utils/request'
import { saveUploadedImage } from '../../../../utils/upload'

export default defineEventHandler(async (event) => {
  try {
    const session = requireAdmin(event, true)
    const projectId = Number(getRouterParam(event, 'id'))
    if (!Number.isInteger(projectId) || projectId <= 0) throw new ValidationError('Identifiant invalide.')

    const parts = await readMultipartFormData(event)
    if (!parts) throw new ValidationError('Aucun fichier reçu.')

    const filePart = parts.find((p) => p.name === 'file')
    if (!filePart || !filePart.data) throw new ValidationError('Sélectionne une image.')

    const altPart = parts.find((p) => p.name === 'altText')?.data?.toString('utf8').trim() || ''
    const captionPart = parts.find((p) => p.name === 'caption')?.data?.toString('utf8').trim() || null
    const isCover = parts.find((p) => p.name === 'isCover')?.data?.toString('utf8') === 'true'
    const sortOrder = Number(parts.find((p) => p.name === 'sortOrder')?.data?.toString('utf8') || 0)

    if (altPart.length < 2) throw new ValidationError('Le texte alternatif est requis.')

    const saved = await saveUploadedImage(filePart.data, filePart.type, 1800)
    const id = await addProjectImage(
      projectId,
      {
        filename: saved.filename,
        altText: altPart,
        caption: captionPart,
        width: saved.width,
        height: saved.height,
        isCover,
        sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      },
      session.userId,
      getDailyIpHash(event),
    )

    return { id, ...saved, altText: altPart, caption: captionPart, isCover }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
