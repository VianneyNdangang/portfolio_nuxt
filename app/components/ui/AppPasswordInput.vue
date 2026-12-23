<script setup lang="ts">
const model = defineModel<string>()

withDefaults(
  defineProps<{
    id?: string
    placeholder?: string
    autocomplete?: string
    required?: boolean
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    id: undefined,
    placeholder: undefined,
    autocomplete: 'current-password',
    required: false,
    disabled: false,
    size: 'lg',
  },
)

const visible = ref(false)
</script>

<template>
  <UInput
    :id="id"
    v-model="model"
    :type="visible ? 'text' : 'password'"
    :placeholder="placeholder"
    :autocomplete="autocomplete"
    :required="required"
    :disabled="disabled"
    :size="size"
    class="w-full"
    :ui="{
      base: 'rounded-lg bg-bg text-ink placeholder:text-ink-muted/60 pe-16',
      trailing: 'pe-2',
    }"
  >
    <template #trailing>
      <UButton
        type="button"
        variant="link"
        color="neutral"
        size="xs"
        :aria-label="visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
        :aria-pressed="visible"
        class="text-xs text-ink-muted hover:text-gold px-1"
        @click="visible = !visible"
      >
        {{ visible ? 'Masquer' : 'Afficher' }}
      </UButton>
    </template>
  </UInput>
</template>
