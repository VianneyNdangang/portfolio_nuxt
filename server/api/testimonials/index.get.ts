import { getPublishedTestimonials } from '../../services/interactionService'
import { toH3Error } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  try {
    const testimonials = await getPublishedTestimonials()
    return { testimonials }
  } catch (err) {
    throw toH3Error(event, err)
  }
})
