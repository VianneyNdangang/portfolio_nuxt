import { getPublicSettings } from '../../services/contentService'
import { toH3Error } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    const settings = await getPublicSettings()
    return { settings }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
