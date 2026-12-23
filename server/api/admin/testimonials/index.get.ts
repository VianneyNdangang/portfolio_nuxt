import { getQuery } from 'h3'
import type { ModerationStatus } from '~~/shared/types'
import { getAdminTestimonials } from '../../../services/interactionService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const raw = String(getQuery(event).status || '')
    const status: ModerationStatus | undefined =
      raw === 'pending' || raw === 'published' || raw === 'rejected' ? raw : undefined
    const testimonials = await getAdminTestimonials(status)
    return { testimonials }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
