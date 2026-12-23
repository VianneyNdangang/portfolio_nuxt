import { getRouterParam } from 'h3'
import { resolvePrivateLink } from '../../services/privateLinkService'
import { toH3Error } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    const token = getRouterParam(event, 'token') || ''
    const config = useRuntimeConfig()
    const access = await resolvePrivateLink(token, config.encryptionKey)
    return { access }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
