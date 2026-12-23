<script setup lang="ts">
import type { AnalyticsOverview, AuditLogEntry } from '~~/shared/types'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Tableau de bord', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { adminFetch } = useAdminAuth()
const days = ref<7 | 30 | 90>(30)
const analytics = ref<AnalyticsOverview | null>(null)
const logs = ref<AuditLogEntry[]>([])
const loading = ref(true)

async function load() {
  loading.value = true
  try {
    const [statsRes, auditRes] = await Promise.all([
      adminFetch<{ analytics: AnalyticsOverview }>(`/api/admin/analytics?days=${days.value}`),
      adminFetch<{ logs: AuditLogEntry[] }>('/api/admin/audit?limit=15'),
    ])
    analytics.value = statsRes.analytics
    logs.value = auditRes.logs
  } finally {
    loading.value = false
  }
}

watch(days, load)
onMounted(load)
</script>

<template>
  <AdminPanel title="Tableau de bord" subtitle="Statistiques">
    <template #right>
      <div class="flex items-center gap-3">
        <UiAppSpinner v-if="loading && analytics" size="sm" />
        <div class="flex gap-2">
          <UiAppButton
            v-for="period in ([7, 30, 90] as const)"
            :key="period"
            size="sm"
            :variant="days === period ? 'primary' : 'outline'"
            @click="days = period"
          >
            {{ period }} j
          </UiAppButton>
        </div>
      </div>
    </template>

    <UiAppLoaderBar v-if="loading" />

    <div v-if="loading && !analytics" class="space-y-6">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <UiAppCard v-for="i in 4" :key="i">
          <UiAppSkeleton class-name="h-3 w-24 mb-4" />
          <UiAppSkeleton class-name="h-9 w-16" />
        </UiAppCard>
      </div>
      <UiAppCard>
        <UiAppSkeleton class-name="h-64 w-full" />
      </UiAppCard>
    </div>

    <template v-else-if="analytics">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <UiAppCard>
          <p class="text-xs uppercase tracking-[0.14em] text-ink-muted">Visiteurs uniques</p>
          <p class="text-3xl font-semibold text-gold mt-3">{{ analytics.uniqueVisitors }}</p>
        </UiAppCard>
        <UiAppCard>
          <p class="text-xs uppercase tracking-[0.14em] text-ink-muted">Pages vues</p>
          <p class="text-3xl font-semibold text-ink mt-3">{{ analytics.pageViews }}</p>
        </UiAppCard>
        <UiAppCard>
          <p class="text-xs uppercase tracking-[0.14em] text-ink-muted">Commentaires reçus</p>
          <p class="text-3xl font-semibold text-ink mt-3">{{ analytics.commentsCount }}</p>
        </UiAppCard>
        <UiAppCard>
          <p class="text-xs uppercase tracking-[0.14em] text-ink-muted">Note moyenne</p>
          <p class="text-3xl font-semibold text-gold mt-3">
            {{ analytics.averageRating !== null ? `${analytics.averageRating}/5` : '—' }}
          </p>
        </UiAppCard>
      </div>

      <UiAppCard>
        <template #header>
          <h2 class="text-lg font-semibold text-ink">Évolution des visites</h2>
        </template>
        <div v-if="analytics.daily.length === 0" class="text-sm text-ink-muted py-10 text-center">
          Aucune visite enregistrée sur cette période.
        </div>
        <AdminAnalyticsLineChart v-else :points="analytics.daily" />
      </UiAppCard>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <UiAppCard>
          <template #header>
            <h2 class="text-base font-semibold text-ink">Projets les plus vus</h2>
          </template>
          <p v-if="analytics.topProjects.length === 0" class="text-xs text-ink-muted">Aucune donnée.</p>
          <ul v-else class="space-y-2 text-sm">
            <li
              v-for="item in analytics.topProjects"
              :key="item.projectId"
              class="flex justify-between gap-2 border-b border-line pb-2"
            >
              <span class="truncate text-ink">{{ item.title }}</span>
              <UiAppBadge>{{ item.views }}</UiAppBadge>
            </li>
          </ul>
        </UiAppCard>

        <UiAppCard>
          <template #header>
            <h2 class="text-base font-semibold text-ink">Sources</h2>
          </template>
          <p v-if="analytics.referrers.length === 0" class="text-xs text-ink-muted">Aucune donnée.</p>
          <ul v-else class="space-y-2 text-sm">
            <li
              v-for="item in analytics.referrers"
              :key="item.source"
              class="flex justify-between gap-2 border-b border-line pb-2"
            >
              <span class="truncate text-ink-muted">{{ item.source }}</span>
              <UiAppBadge>{{ item.views }}</UiAppBadge>
            </li>
          </ul>
        </UiAppCard>

        <UiAppCard>
          <template #header>
            <h2 class="text-base font-semibold text-ink">Appareils</h2>
          </template>
          <p v-if="analytics.devices.length === 0" class="text-xs text-ink-muted">Aucune donnée.</p>
          <AdminAnalyticsDeviceChart v-else :devices="analytics.devices" />
        </UiAppCard>
      </div>

      <UiAppCard>
        <template #header>
          <h2 class="text-base font-semibold text-ink">Journal récent</h2>
        </template>
        <ul class="space-y-2 text-xs font-mono text-ink-muted">
          <li
            v-for="entry in logs"
            :key="entry.id"
            class="flex flex-wrap justify-between gap-2 border-b border-line pb-2"
          >
            <span class="text-gold">{{ entry.action }}</span>
            <span>{{ new Date(entry.createdAt).toLocaleString('fr-FR') }}</span>
          </li>
        </ul>
      </UiAppCard>
    </template>
  </AdminPanel>
</template>
