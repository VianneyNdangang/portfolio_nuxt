import { getPublicSettings, getSitePhotos, getSkills } from '../../services/contentService'
import { getPublishedTestimonials } from '../../services/interactionService'
import { getPublicProjects } from '../../services/projectService'
import { toH3Error } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    const [settings, skills, projects, testimonials, photos] = await Promise.all([
      getPublicSettings(),
      getSkills(),
      getPublicProjects(undefined, true),
      getPublishedTestimonials(),
      getSitePhotos(),
    ])
    return { settings, skills, projects, testimonials, photos }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
