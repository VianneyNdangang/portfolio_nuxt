import { getRouterParam, readBody } from 'h3'
import { submitProjectComment } from '../../../services/interactionService'
import { RateLimitError, toH3Error } from '../../../utils/errors'
import { checkRateLimit } from '../../../utils/rateLimit'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const ipHash = getDailyIpHash(event)
    const limit = checkRateLimit(`comment:${ipHash}`, 5, 10 * 60 * 1000)
    if (!limit.allowed) {
      throw new RateLimitError('Tu as envoyé trop de commentaires récemment.')
    }
    const slug = getRouterParam(event, 'slug') || ''
    const body = await readBody(event)
    const result = await submitProjectComment(slug, body, ipHash)
    return {
      ...result,
      message: 'Merci. Ton commentaire sera affiché après validation.',
    }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
