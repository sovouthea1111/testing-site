import api from '~/composables/admin/api'

const prefix = '/notifications'

export const getNotifications = (params: any = {}) => api.get(prefix + '/list', { params }).then(res => res.data)

export const getUnreadCount = () => api.get(prefix + '/unread-count').then(res => res.data)

export const markAsRead = (id: number) => api.post(`${prefix}/${id}/mark-read`)

export const markAllAsRead = () => api.post(prefix + '/mark-all-read')

export const deleteNotification = (id: number) => api.delete(`${prefix}/${id}`)

export const getStats = () => api.get(prefix + '/stats').then(res => res.data)

export const generateExpiryNotifications = () => api.post(prefix + '/generate-expiry')
