<script setup lang="ts">
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { Line } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

const props = defineProps<{
  points: Array<{ date: string; pageViews: number; uniqueVisitors: number }>
}>()

const chartData = computed<ChartData<'line'>>(() => ({
  labels: props.points.map((p) => p.date.slice(5)),
  datasets: [
    {
      label: 'Pages vues',
      data: props.points.map((p) => p.pageViews),
      borderColor: '#C9A24B',
      backgroundColor: 'rgba(201, 162, 75, 0.12)',
      borderWidth: 2,
      pointRadius: 2.5,
      pointBackgroundColor: '#C9A24B',
      tension: 0.32,
      fill: true,
    },
    {
      label: 'Visiteurs uniques',
      data: props.points.map((p) => p.uniqueVisitors),
      borderColor: '#A9A59D',
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderDash: [4, 4],
      pointRadius: 2,
      pointBackgroundColor: '#A9A59D',
      tension: 0.32,
    },
  ],
}))

const chartOptions: ChartOptions<'line'> = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: {
      labels: { color: '#A9A59D', boxWidth: 12, font: { family: 'Inter', size: 12 } },
    },
    tooltip: {
      backgroundColor: '#151517',
      borderColor: 'rgba(242, 239, 234, 0.15)',
      borderWidth: 1,
      titleColor: '#F2EFEA',
      bodyColor: '#C9A24B',
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(242, 239, 234, 0.06)' },
      ticks: { color: '#87837B', font: { size: 11 } },
    },
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(242, 239, 234, 0.06)' },
      ticks: { color: '#87837B', precision: 0, font: { size: 11 } },
    },
  },
}
</script>

<template>
  <ClientOnly>
    <div class="h-64 w-full">
      <Line :data="chartData" :options="chartOptions" />
    </div>
    <template #fallback>
      <UiAppSkeleton class-name="h-64 w-full" />
    </template>
  </ClientOnly>
</template>
