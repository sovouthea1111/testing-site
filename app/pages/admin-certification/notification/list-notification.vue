<template>
  <div class="flex justify-end gap-2 mb-6">
    <Button
      v-if="unreadCount > 0"
      @click="markAllAsRead"
      :loading="isMarkingAllRead"
      class="bg-blue-600 border-0"
      label="Mark All as Read"
    />
    <Button
      @click="refreshNotifications"
      :loading="isLoading"
      class="bg-gray-600 border-0"
      icon="pi pi-refresh"
      label="Refresh"
    />
  </div>

  <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
    <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div class="flex items-center">
        <div class="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
          <Icon icon="mdi:certificate" class="w-6 h-6 text-red-600 dark:text-red-400" />
        </div>
        <div class="ml-4">
          <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Expiring Today</p>
          <p class="text-2xl font-bold text-gray-900 dark:text-white">
            {{ stats.expiring_today }}
          </p>
        </div>
      </div>
    </div>

    <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div class="flex items-center">
        <div class="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
          <Icon icon="mdi:clock-alert" class="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
        </div>
        <div class="ml-4">
          <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Expiring Tomorrow</p>
          <p class="text-2xl font-bold text-gray-900 dark:text-white">
            {{ stats.expiring_tomorrow }}
          </p>
        </div>
      </div>
    </div>

    <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div class="flex items-center">
        <div class="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
          <Icon icon="mdi:calendar-week" class="w-6 h-6 text-orange-600 dark:text-orange-400" />
        </div>
        <div class="ml-4">
          <p class="text-sm font-medium text-gray-600 dark:text-gray-400">This Week</p>
          <p class="text-2xl font-bold text-gray-900 dark:text-white">
            {{ stats.expiring_this_week }}
          </p>
        </div>
      </div>
    </div>

    <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div class="flex items-center">
        <div class="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
          <Icon icon="mdi:alert-circle" class="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </div>
        <div class="ml-4">
          <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Expired</p>
          <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ stats.expired }}</p>
        </div>
      </div>
    </div>
  </div>

  <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
    <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
      <h2 class="text-lg font-semibold text-gray-900 dark:text-white">All Notifications</h2>
      <p class="text-sm text-gray-600 dark:text-gray-400">
        {{ notifications.length }} notifications
      </p>
    </div>

    <div v-if="isLoading" class="p-8 text-center">
      <Icon
        icon="mdi:loading"
        class="w-8 h-8 animate-spin mx-auto text-gray-400"
      />
      <p class="text-gray-500 dark:text-gray-400 mt-2">Loading notifications...</p>
    </div>

    <div v-else-if="notifications.length === 0" class="p-8 text-center">
      <Icon icon="mdi:bell-off" class="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600" />
      <h3 class="text-lg font-medium text-gray-900 dark:text-white mt-4">No notifications</h3>
      <p class="text-gray-500 dark:text-gray-400 mt-2">You're all caught up!</p>
    </div>

    <div v-else class="divide-y divide-gray-200 dark:divide-gray-700">
      <NotificationItem
        v-for="notification in notifications"
        :key="notification.id"
        :notification="notification"
        @mark-read="handleMarkAsRead"
        @view="handleView"
        @delete="handleDelete"
      />
    </div>

    <div
      v-if="notifications.length > 0"
      class="px-6 py-4 border-t border-gray-200"
    >
      <div class="flex items-center justify-between">
        <p class="text-sm text-gray-700">
          Showing {{ notifications.length }} notifications
        </p>
        <Button
          v-if="hasMore"
          @click="loadMore"
          :loading="isLoadingMore"
          class="bg-blue-600 border-0"
          label="Load More"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  definePageMeta({
    layout: 'admin-certification-layout'
  })
  import { ref, onMounted } from 'vue'
  import { Icon } from '@iconify/vue'
  import NotificationItem from '~/components/admin/notifications/NotificationItem.vue'
  import Button from 'primevue/button'
  import { viewCertificate } from '~/utils/notificationUtils'
  import {
    getNotifications,
    getStats,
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

  interface Stats {
    expiring_today: number
    expiring_tomorrow: number
    expiring_this_week: number
    expired: number
  }

  const notifications = ref<Notification[]>([])
  const stats = ref<Stats>({
    expiring_today: 0,
    expiring_tomorrow: 0,
    expiring_this_week: 0,
    expired: 0
  })
  const unreadCount = ref(0)
  const isLoading = ref(false)
  const isMarkingAllRead = ref(false)
  const isLoadingMore = ref(false)
  const hasMore = ref(true)
  const currentPage = ref(1)

  // Methods
  const loadNotifications = async (page = 1, append = false) => {
    try {
      if (page === 1) {
        isLoading.value = true
      } else {
        isLoadingMore.value = true
      }

      const response = await getNotifications({
        limit: 20,
        page: page
      })

      if (append) {
        notifications.value = [
          ...notifications.value,
          ...response.notifications
        ]
      } else {
        notifications.value = response.notifications
      }

      unreadCount.value = response.unread_count
      hasMore.value = response.notifications.length === 20
      currentPage.value = page
    } catch (error) {
      console.error('Error loading notifications:', error)
    } finally {
      isLoading.value = false
      isLoadingMore.value = false
    }
  }

  const loadStats = async () => {
    try {
      const response = await getStats()
      stats.value = response.stats
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  const refreshNotifications = async () => {
    await Promise.all([loadNotifications(1, false), loadStats()])
  }

  const markAllAsRead = async () => {
    try {
      isMarkingAllRead.value = true
      await apiMarkAllAsRead()
      await loadNotifications(1, false)
    } catch (error) {
      console.error('Error marking all as read:', error)
    } finally {
      isMarkingAllRead.value = false
    }
  }

  const loadMore = async () => {
    await loadNotifications(currentPage.value + 1, true)
  }

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await apiMarkAsRead(notificationId)
      await loadNotifications(1, false)
    } catch (error) {
      console.error('Error marking as read:', error)
    }
  }

  const handleView = (notification: Notification) => {
    if (notification.certificate) {
      viewCertificate(notification.certificate.certificate_number, '/admin-certification/certificate')
    }
  }

  const handleDelete = async (notificationId: number) => {
    try {
      await apiDeleteNotification(notificationId)
      await loadNotifications(1, false)
    } catch (error) {
      console.error('Error deleting notification:', error)
    }
  }

  onMounted(() => {
    refreshNotifications()
  })
</script>
