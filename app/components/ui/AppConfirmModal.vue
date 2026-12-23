<script setup lang="ts">
const open = defineModel<boolean>({ default: false })

withDefaults(
  defineProps<{
    title?: string
    description?: string
    confirmLabel?: string
    cancelLabel?: string
    loading?: boolean
    danger?: boolean
  }>(),
  {
    title: 'Confirmer cette action',
    description: 'Es-tu sûr de vouloir continuer ?',
    confirmLabel: 'Confirmer',
    cancelLabel: 'Annuler',
    loading: false,
    danger: false,
  },
)

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

function onCancel() {
  open.value = false
  emit('cancel')
}

function onConfirm() {
  emit('confirm')
}
</script>

<template>
  <UModal v-model:open="open" :title="title" :description="description">
    <template #footer>
      <div class="flex items-center justify-end gap-3 w-full">
        <UiAppButton variant="outline" size="sm" :disabled="loading" @click="onCancel">
          {{ cancelLabel }}
        </UiAppButton>
        <UButton
          size="sm"
          :color="danger ? 'error' : 'primary'"
          :loading="loading"
          class="rounded-lg px-5 py-2"
          @click="onConfirm"
        >
          {{ confirmLabel }}
        </UButton>
      </div>
    </template>
  </UModal>
</template>
