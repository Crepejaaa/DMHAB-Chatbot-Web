import { reactive } from 'vue'

let nextToastId = 1

export const notificationState = reactive({
  toasts: [],
  confirmDialog: null,
})

export const dismissToast = (id) => {
  const idx = notificationState.toasts.findIndex((t) => t.id === id)
  if (idx !== -1) {
    notificationState.toasts.splice(idx, 1)
  }
}

export const showToast = (message, type = 'info', durationMs = 4500) => {
  if (!message) return
  const id = nextToastId++
  notificationState.toasts.push({ id, message: String(message), type })
  if (durationMs > 0) {
    setTimeout(() => dismissToast(id), durationMs)
  }
  return id
}

export const showConfirm = ({ title = '', message = '', confirmText = '', cancelText = '' }) => {
  return new Promise((resolve) => {
    notificationState.confirmDialog = {
      title,
      message,
      confirmText,
      cancelText,
      resolve: (accepted) => {
        notificationState.confirmDialog = null
        resolve(Boolean(accepted))
      },
    }
  })
}
