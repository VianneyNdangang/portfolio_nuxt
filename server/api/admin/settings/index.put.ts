import { readBody } from 'h3'
import { saveSettings } from '../../../services/contentService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const session = requireAdmin(event, true)
    const settings = await saveSettings(await readBody(event), session.userId, getDailyIpHash(event))
    return { settings }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
