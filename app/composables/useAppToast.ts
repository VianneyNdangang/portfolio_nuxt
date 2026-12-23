export function useAppToast() {
  const toast = useToast()

  function notifySuccess(title: string, description?: string) {
    toast.add({
      title,
      description,
      color: 'primary',
    })
  }

  function notifyError(title: string, description?: string) {
    toast.add({
      title,
      description,
      color: 'error',
    })
  }

  return {
    toast,
    notifySuccess,
    notifyError,
  }
}
