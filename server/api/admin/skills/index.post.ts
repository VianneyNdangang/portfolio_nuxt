import { readBody } from 'h3'
import { createSkill } from '../../../services/contentService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const session = requireAdmin(event, true)
    const id = await createSkill(await readBody(event), session.userId, getDailyIpHash(event))
    return { id }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
