import { readBody } from 'h3'
import { createPrivateLink } from '../../../services/privateLinkService'
import { requireAdmin } from '../../../utils/auth'
import { toH3Error } from '../../../utils/errors'
import { getDailyIpHash } from '../../../utils/request'

export default defineEventHandler(async (event) => {
  try {
    const session = requireAdmin(event, true)
    const config = useRuntimeConfig()
    const created = await createPrivateLink(
      await readBody(event),
      config.encryptionKey,
      session.userId,
      getDailyIpHash(event),
    )
    return {
      ...created,
      url: `${config.public.siteUrl}/acces/${created.rawToken}`,
    }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
