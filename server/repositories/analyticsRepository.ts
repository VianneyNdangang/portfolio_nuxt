// Enregistre les visites anonymisées et agrège les statistiques du tableau de bord.
// Aucune adresse IP brute ni cookie tiers n'est stocké.
import type { RowDataPacket } from 'mysql2/promise'
import type { AnalyticsOverview, DeviceType } from '~~/shared/types'
import { executeSql, queryRows } from '../utils/db'

export async function insertVisit(data: {
  visitorHash: string
  path: string
  projectId: number | null
  referrerHost: string | null
  countryCode: string | null
  deviceType: DeviceType
}): Promise<void> {
  await executeSql(
    `INSERT INTO visits (visitor_hash, path, project_id, referrer_host, country_code, device_type)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [data.visitorHash, data.path, data.projectId, data.referrerHost, data.countryCode, data.deviceType],
  )
}

export async function queryAnalyticsOverview(days: number): Promise<AnalyticsOverview> {
  const safeDays = [7, 30, 90].includes(days) ? days : 30

  const [totalsRows, dailyRows, projectRows, referrerRows, countryRows, deviceRows, feedbackRows] =
    await Promise.all([
      queryRows<Array<RowDataPacket & { page_views: number; unique_visitors: number }>>(
        `SELECT COUNT(*) AS page_views, COUNT(DISTINCT visitor_hash) AS unique_visitors
         FROM visits
         WHERE visited_at >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
        [safeDays],
      ),
      queryRows<Array<RowDataPacket & { day: string; page_views: number; unique_visitors: number }>>(
        `SELECT DATE_FORMAT(visited_at, '%Y-%m-%d') AS day,
                COUNT(*) AS page_views,
                COUNT(DISTINCT visitor_hash) AS unique_visitors
         FROM visits
         WHERE visited_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
         GROUP BY day
         ORDER BY day ASC`,
        [safeDays],
      ),
      queryRows<Array<RowDataPacket & { project_id: number; title: string; slug: string; views: number }>>(
        `SELECT p.id AS project_id, p.title, p.slug, COUNT(*) AS views
         FROM visits v
         INNER JOIN projects p ON p.id = v.project_id
         WHERE v.visited_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
         GROUP BY p.id, p.title, p.slug
         ORDER BY views DESC
         LIMIT 8`,
        [safeDays],
      ),
      queryRows<Array<RowDataPacket & { source: string; views: number }>>(
        `SELECT COALESCE(referrer_host, 'Accès direct') AS source, COUNT(*) AS views
         FROM visits
         WHERE visited_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
         GROUP BY source
         ORDER BY views DESC
         LIMIT 8`,
        [safeDays],
      ),
      queryRows<Array<RowDataPacket & { country: string; views: number }>>(
        `SELECT COALESCE(country_code, 'NC') AS country, COUNT(*) AS views
         FROM visits
         WHERE visited_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
         GROUP BY country
         ORDER BY views DESC
         LIMIT 8`,
        [safeDays],
      ),
      queryRows<Array<RowDataPacket & { device: DeviceType; views: number }>>(
        `SELECT device_type AS device, COUNT(*) AS views
         FROM visits
         WHERE visited_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
         GROUP BY device_type
         ORDER BY views DESC`,
        [safeDays],
      ),
      queryRows<Array<RowDataPacket & { comments_count: number; testimonials_count: number; avg_rating: number | null }>>(
        `SELECT
           (SELECT COUNT(*) FROM comments WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)) AS comments_count,
           (SELECT COUNT(*) FROM testimonials WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)) AS testimonials_count,
           (SELECT AVG(rating) FROM testimonials WHERE status = 'published') AS avg_rating`,
        [safeDays, safeDays],
      ),
    ])

  const totals = totalsRows[0]
  const feedback = feedbackRows[0]

  return {
    days: safeDays,
    uniqueVisitors: Number(totals?.unique_visitors || 0),
    pageViews: Number(totals?.page_views || 0),
    commentsCount: Number(feedback?.comments_count || 0),
    testimonialsCount: Number(feedback?.testimonials_count || 0),
    averageRating:
      feedback?.avg_rating !== null && feedback?.avg_rating !== undefined
        ? Number(Number(feedback.avg_rating).toFixed(1))
        : null,
    daily: dailyRows.map((r) => ({
      date: r.day,
      pageViews: Number(r.page_views),
      uniqueVisitors: Number(r.unique_visitors),
    })),
    topProjects: projectRows.map((r) => ({
      projectId: r.project_id,
      title: r.title,
      slug: r.slug,
      views: Number(r.views),
    })),
    referrers: referrerRows.map((r) => ({ source: r.source, views: Number(r.views) })),
    countries: countryRows.map((r) => ({ country: r.country, views: Number(r.views) })),
    devices: deviceRows.map((r) => ({ device: r.device, views: Number(r.views) })),
  }
}
