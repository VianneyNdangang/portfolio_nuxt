<script setup lang="ts">
import { ArcElement, Chart as ChartJS, Legend, Tooltip, type ChartData, type ChartOptions } from 'chart.js'
import { Doughnut } from 'vue-chartjs'
import type { DeviceType } from '~~/shared/types'

ChartJS.register(ArcElement, Tooltip, Legend)

const props = defineProps<{
  devices: Array<{ device: DeviceType; views: number }>
}>()

const chartData = computed<ChartData<'doughnut'>>(() => ({
  labels: props.devices.map((d) => d.device),
  datasets: [
    {
      data: props.devices.map((d) => d.views),
      backgroundColor: ['#C9A24B', '#7A766E', '#4F4D49', '#2A2A2E'],
      borderColor: '#151517',
      borderWidth: 2,
    },
  ],
}))

const chartOptions: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '66%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: { color: '#A9A59D', boxWidth: 10, padding: 12, font: { family: 'Inter', size: 11 } },
    },
    tooltip: {
      backgroundColor: '#151517',
      borderColor: 'rgba(242, 239, 234, 0.15)',
      borderWidth: 1,
      titleColor: '#F2EFEA',
      bodyColor: '#C9A24B',
    },
  },
}
</script>

<template>
  <ClientOnly>
    <div class="h-48 w-full">
      <Doughnut :data="chartData" :options="chartOptions" />
    </div>
    <template #fallback>
      <UiAppSkeleton class-name="h-48 w-full" />
    </template>
  </ClientOnly>
</template>
