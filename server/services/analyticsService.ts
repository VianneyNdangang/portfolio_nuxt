// Gère l'enregistrement des visites anonymisées et la synthèse statistique.
// Résout le projet à partir du slug pour comptabiliser les vues par réalisation.
import type { AnalyticsOverview, DeviceType } from '~~/shared/types'
import { insertVisit, queryAnalyticsOverview } from '../repositories/analyticsRepository'
import { findProjectBySlug } from '../repositories/projectRepository'

export interface VisitRecordInput {
  visitorHash: string
  path: string
  projectSlug: string | null
  referrerHost: string | null
  countryCode: string | null
  deviceType: DeviceType
}

export async function recordPageVisit(input: VisitRecordInput): Promise<void> {
  let projectId: number | null = null
  if (input.projectSlug) {
    const project = await findProjectBySlug(input.projectSlug, true)
    projectId = project?.id ?? null
  }
  await insertVisit({
    visitorHash: input.visitorHash,
    path: input.path,
    projectId,
    referrerHost: input.referrerHost,
    countryCode: input.countryCode,
    deviceType: input.deviceType,
  })
}

export async function getAnalyticsOverview(days: number): Promise<AnalyticsOverview> {
  const normalized = [7, 30, 90].includes(days) ? days : 30
  return queryAnalyticsOverview(normalized)
}
