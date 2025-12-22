<template>
  <div class="relative">
    <!-- Notification Bell Icon -->
    <button
      @click="toggleDropdown"
      class="relative p-2 text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-full transition-colors duration-200"
      :class="{ 'text-blue-600': hasUnread }"
    >
      <Icon
        icon="mdi:bell"
        class="w-6 h-6"
        :class="{ 'animate-pulse': hasUnread }"
      />

      <span
        v-if="unreadCount > 0"
        class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium"
      >
        {{ unreadCount > 99 ? '99+' : unreadCount }}
      </span>
    </button>

    <div
      v-if="isOpen"
      class="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
      @click.stop
    >
      <div class="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-900">Notifications</h3>
        <div class="flex items-center space-x-2">
          <button
            v-if="unreadCount > 0"
            @click="markAllAsRead"
            class="text-sm text-blue-600 hover:text-blue-800 font-medium"
            :disabled="isMarkingAllRead"
          >
            {{ isMarkingAllRead ? 'Marking...' : 'Mark all read' }}
          </button>
          <button
            @click="closeDropdown"
            class="text-gray-400 hover:text-gray-600"
          >
            <Icon icon="mdi:close" class="w-5 h-5" />
          </button>
        </div>
      </div>

      <div class="max-h-96 overflow-y-auto">
        <div v-if="isLoading" class="p-4 text-center">
          <Icon icon="mdi:loading" class="w-6 h-6 animate-spin mx-auto text-gray-400" />
          <p class="text-sm text-gray-500 mt-2">Loading notifications...</p>
        </div>

        <div v-else-if="notifications.length === 0" class="p-4 text-center">
          <Icon icon="mdi:bell-off" class="w-8 h-8 mx-auto text-gray-300" />
          <p class="text-sm text-gray-500 mt-2">No notifications</p>
        </div>

        <div v-else>
          <NotificationItem
            v-for="notification in notifications"
            :key="notification.id"
            :notification="notification"
            @mark-read="handleMarkAsRead"
            @view="handleView"
            @delete="handleDelete"
          />
        </div>
      </div>

      <div class="px-4 py-3 border-t border-gray-200">
        <button
          @click="viewAllNotifications"
          class="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          View all notifications
        </button>
      </div>
    </div>

    <div
      v-if="isOpen"
      @click="closeDropdown"
      class="fixed inset-0 z-40"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Icon } from '@iconify/vue'
import { useRoute } from 'vue-router'
import NotificationItem from '~/components/admin/notifications/NotificationItem.vue'

import { viewCertificate } from '~/utils/notificationUtils'
import {
  getNotifications,
  getUnreadCount,
  markAllAsRead as apiMarkAllAsRead,
  markAsRead as apiMarkAsRead,
  deleteNotification as apiDeleteNotification
} from '~/composables/admin/notification'

interface Notification {
  id: number
  type: string
  title: string
  message: string
  data: any
  is_read: boolean
  read_at: string | null
  created_at: string
  certificate?: {
    id: number
    certificate_number: string
    expiryDate: string
    scope: string
  }
  company?: {
    id: number
    name: string
    scheme: string
  }
}

const isOpen = ref(false)
const isLoading = ref(false)
const isMarkingAllRead = ref(false)
const notifications = ref<Notification[]>([])
const unreadCount = ref(0)
const route = useRoute()

const hasUnread = computed(() => unreadCount.value > 0)

const toggleDropdown = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    loadNotifications()
  }
}

const closeDropdown = () => {
  isOpen.value = false
}

const loadNotifications = async () => {
  try {
    isLoading.value = true
    const data = await getNotifications({ limit: 10 })

    notifications.value = data.notifications
    unreadCount.value = data.unread_count
  } catch (error) {
    console.error('Error loading notifications:', error)
  } finally {
    isLoading.value = false
  }
}

const loadUnreadCount = async () => {
  try {
    const data = await getUnreadCount()
    unreadCount.value = data.unread_count
  } catch (error) {
    console.error('Error loading unread count:', error)
  }
}

const markAllAsRead = async () => {
  try {
    isMarkingAllRead.value = true
    await apiMarkAllAsRead()
    await loadNotifications()
  } catch (error) {
    console.error('Error marking all as read:', error)
  } finally {
    isMarkingAllRead.value = false
  }
}

const handleMarkAsRead = async (notificationId: number) => {
  try {
    await apiMarkAsRead(notificationId)
    await loadNotifications()
  } catch (error) {
    console.error('Error marking as read:', error)
  }
}

const handleView = (notification: Notification) => {
  if (notification.certificate) {
    const isCertification = route.path.startsWith('/admin-certification')
    const baseUrl = isCertification ? '/admin-certification/certificate' : '/admin/cert-verification'
    viewCertificate(notification.certificate.certificate_number, baseUrl)
  }
  closeDropdown()
}

const handleDelete = async (notificationId: number) => {
  try {
    await apiDeleteNotification(notificationId)
    await loadNotifications()
  } catch (error) {
    console.error('Error deleting notification:', error)
  }
}

const viewAllNotifications = () => {
  const isCertification = route.path.startsWith('/admin-certification')
  if (isCertification) {
    navigateTo('/admin-certification/notification/list-notification')
  } else {
    navigateTo('/admin/notification/list-notification')
  }
  closeDropdown()
}

let refreshInterval: NodeJS.Timeout

onMounted(() => {
  loadUnreadCount()
  refreshInterval = setInterval(loadUnreadCount, 30000)
  window.addEventListener('notification-updated', loadUnreadCount)
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
  window.removeEventListener('notification-updated', loadUnreadCount)
})
</script>