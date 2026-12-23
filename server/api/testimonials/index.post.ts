import { readBody } from 'h3'
import { submitTestimonial } from '../../services/interactionService'
import { RateLimitError, toH3Error } from '../../utils/errors'
import { checkRateLimit } from '../../utils/rateLimit'
import { getDailyIpHash } from '../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const ipHash = getDailyIpHash(event)
    const limit = checkRateLimit(`testimonial:${ipHash}`, 3, 30 * 60 * 1000)
    if (!limit.allowed) {
      throw new RateLimitError('Trop de soumissions récentes. Réessaie plus tard.')
    }
    const body = await readBody(event)
    const result = await submitTestimonial(body, ipHash)
    return {
      ...result,
      message: 'Merci pour ton retour. Il sera visible après relecture.',
    }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
