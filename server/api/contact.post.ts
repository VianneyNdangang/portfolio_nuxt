import { readBody } from 'h3'
import { submitContactMessage } from '../services/interactionService'
import { RateLimitError, toH3Error } from '../utils/errors'
import { checkRateLimit } from '../utils/rateLimit'
import { getDailyIpHash } from '../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const ipHash = getDailyIpHash(event)
    const limit = checkRateLimit(`contact:${ipHash}`, 5, 15 * 60 * 1000)
    if (!limit.allowed) {
      throw new RateLimitError('Trop de messages envoyés en peu de temps. Réessaie plus tard.')
    }
    const body = await readBody(event)
    const result = await submitContactMessage(body, ipHash)
    return {
      ...result,
      message: 'Message bien reçu. Je te répondrai dès que possible.',
    }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
