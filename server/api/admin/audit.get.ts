import { getQuery } from 'h3'
import { listRecentAuditLogs } from '../../repositories/auditRepository'
import { requireAdmin } from '../../utils/auth'
import { toH3Error } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const limit = Number(getQuery(event).limit || 60)
    const logs = await listRecentAuditLogs(limit)
    return { logs }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
