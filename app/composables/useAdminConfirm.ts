export interface ConfirmOptions {
  title: string
  description: string
  confirmLabel?: string
  danger?: boolean
}

export function useAdminConfirm() {
  const open = ref(false)
  const loading = ref(false)
  const options = ref<ConfirmOptions>({
    title: 'Confirmer cette action',
    description: 'Es-tu sûr de vouloir continuer ?',
    confirmLabel: 'Confirmer',
    danger: false,
  })
  let pendingAction: (() => Promise<void>) | null = null

  function askConfirm(opts: ConfirmOptions, action: () => Promise<void>) {
    options.value = {
      confirmLabel: 'Confirmer',
      danger: false,
      ...opts,
    }
    pendingAction = action
    open.value = true
  }

  async function executeConfirm() {
    if (!pendingAction) return
    loading.value = true
    try {
      await pendingAction()
      open.value = false
    } finally {
      loading.value = false
      pendingAction = null
    }
  }

  return {
    confirmOpen: open,
    confirmLoading: loading,
    confirmOptions: options,
    askConfirm,
    executeConfirm,
  }
}
