import { getQuery } from 'h3'
import { getAnalyticsOverview } from '../../services/analyticsService'
import { requireAdmin } from '../../utils/auth'
import { toH3Error } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const days = Number(getQuery(event).days || 30)
    const analytics = await getAnalyticsOverview(days)
    return { analytics }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
