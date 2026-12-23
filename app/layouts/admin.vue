<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const { session, logout } = useAdminAuth()

const navItems = computed<NavigationMenuItem[][]>(() => [
  [
    { label: 'Tableau de bord', to: '/admin', exact: true },
    { label: 'Projets', to: '/admin/projets' },
    { label: 'Compétences', to: '/admin/competences' },
    { label: 'Parcours', to: '/admin/experiences' },
    { label: 'Photos', to: '/admin/photos' },
  ],
  [
    { label: 'Commentaires', to: '/admin/commentaires' },
    { label: 'Témoignages', to: '/admin/temoignages' },
    { label: 'Messages', to: '/admin/messages' },
    { label: 'Liens privés', to: '/admin/liens-prives' },
    { label: 'Paramètres', to: '/admin/parametres' },
  ],
])
</script>

<template>
  <UDashboardGroup class="bg-bg text-ink">
    <UDashboardSidebar
      collapsible
      resizable
      class="bg-surface border-r border-line"
      :ui="{
        header: 'border-b border-line px-4 py-4',
        footer: 'border-t border-line px-4 py-4',
      }"
    >
      <template #header="{ collapsed }">
        <NuxtLink to="/admin" class="flex items-center gap-3 min-w-0">
          <span class="w-8 h-8 shrink-0 rounded-lg border border-line-gold flex items-center justify-center text-xs font-semibold text-gold">
            VN
          </span>
          <div v-if="!collapsed" class="min-w-0">
            <p class="text-sm font-semibold text-ink truncate">Administration</p>
            <p class="text-xs text-ink-muted truncate">{{ session.user?.name || 'Vianney Ndangang' }}</p>
          </div>
        </NuxtLink>
      </template>

      <template #default="{ collapsed }">
        <UiAppNavMenu
          :items="navItems"
          orientation="vertical"
          variant="pill"
          :highlight="!collapsed"
          aria-label="Navigation administration"
          class="w-full"
        />
      </template>

      <template #footer="{ collapsed }">
        <div class="flex flex-col gap-2 w-full">
          <UiAppButton to="/" variant="ghost" size="sm" class="justify-start">
            {{ collapsed ? '↗' : 'Voir le site public' }}
          </UiAppButton>
          <UiAppButton variant="ghost" size="sm" class="justify-start" @click="logout">
            {{ collapsed ? '⎋' : 'Se déconnecter' }}
          </UiAppButton>
        </div>
      </template>
    </UDashboardSidebar>

    <slot />
  </UDashboardGroup>
</template>
