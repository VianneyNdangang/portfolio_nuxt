import { getExperiences, getPublicSettings, getSitePhotos, getSkills } from '../../services/contentService'
import { toH3Error } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    const [settings, experiences, skills, photos] = await Promise.all([
      getPublicSettings(),
      getExperiences(),
      getSkills(),
      getSitePhotos(),
    ])
    return { settings, experiences, skills, photos }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
