<template>
  <div
    class="px-4 py-3 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150"
    :class="{ 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-blue-500': !notification.is_read }"
  >
    <div class="flex items-start space-x-3">
      <div class="flex-shrink-0">
        <div
          class="w-8 h-8 rounded-full flex items-center justify-center"
          :class="getIconClass()"
        >
          <Icon :icon="getIcon()" class="w-4 h-4" />
        </div>
      </div>

      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <p
              class="text-sm font-medium"
              :class="notification.is_read ? 'text-gray-700 dark:text-gray-300' : 'text-gray-900 dark:text-white'"
            >
              {{ notification.title }}
            </p>
            <p
              class="text-sm mt-1"
              :class="notification.is_read ? 'text-gray-500 dark:text-gray-400' : 'text-gray-700 dark:text-gray-300'"
            >
              {{ notification.message }}
            </p>

            <div v-if="notification.certificate" class="mt-2 text-xs text-gray-500 dark:text-gray-400">
              <span class="font-medium">Certificate:</span> {{ notification.certificate.certificate_number }}
              <span v-if="notification.company" class="ml-2">
                <span class="font-medium">Company:</span> {{ notification.company.name }}
              </span>
            </div>

            <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">
              {{ formatTime(notification.created_at) }}
            </p>
          </div>

          <div class="relative">
            <button
              @click="toggleMenu"
              class="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-full"
            >
              <Icon icon="mdi:dots-vertical" class="w-4 h-4" />
            </button>

            <div
              v-if="showMenu"
              class="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-10"
              @click.stop
            >
              <div class="py-1">
                <button
                  v-if="!notification.is_read"
                  @click="markAsRead"
                  class="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Icon icon="mdi:check" class="w-4 h-4 mr-2" />
                  Mark as read
                </button>
                <button
                  v-else
                  @click="markAsUnread"
                  class="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Icon icon="mdi:check-all" class="w-4 h-4 mr-2" />
                  Mark as unread
                </button>

                <!-- View Certificate -->
                <button
                  v-if="notification.certificate"
                  @click="viewCertificate"
                  class="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Icon icon="mdi:eye" class="w-4 h-4 mr-2" />
                  View certificate
                </button>

                <!-- View Company -->
                <button
                  v-if="notification.company"
                  @click="viewCompanyAction"
                  class="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Icon icon="mdi:office-building" class="w-4 h-4 mr-2" />
                  View company
                </button>

                <!-- Divider -->
                <div class="border-t border-gray-100 dark:border-gray-700 my-1"></div>

                <!-- Delete -->
                <button
                  @click="deleteNotification"
                  class="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Icon icon="mdi:delete" class="w-4 h-4 mr-2" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Icon } from '@iconify/vue'
import { formatDistanceToNow } from 'date-fns'
import { viewCompany } from '~/utils/notificationUtils'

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

const props = defineProps<{
  notification: Notification
}>()

const emit = defineEmits<{
  'mark-read': [id: number]
  'view': [notification: Notification]
  'delete': [id: number]
}>()

const showMenu = ref(false)

const toggleMenu = () => {
  showMenu.value = !showMenu.value
}

const markAsRead = () => {
  emit('mark-read', props.notification.id)
  showMenu.value = false
}

const markAsUnread = () => {
  showMenu.value = false
}

const viewCertificate = () => {
  emit('view', props.notification)
  showMenu.value = false
}

const viewCompanyAction = () => {
  if (props.notification.company) {
    const route = useRoute()
    const isCertification = route.path.startsWith('/admin-certification')
    const baseUrl = isCertification ? '/admin-certification/company' : '/admin/company'
    viewCompany(props.notification.company.name, baseUrl)
  }
  showMenu.value = false
}

const deleteNotification = () => {
  emit('delete', props.notification.id)
  showMenu.value = false
}

const getIcon = () => {
  switch (props.notification.type) {
    case 'certificate_expiry':
      return 'mdi:certificate'
    case 'system':
      return 'mdi:cog'
    default:
      return 'mdi:bell'
  }
}

const getIconClass = () => {
  switch (props.notification.type) {
    case 'certificate_expiry':
      return 'bg-red-100 text-red-600'
    case 'system':
      return 'bg-blue-100 text-blue-600'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

const formatTime = (dateString: string) => {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true })
  } catch (error) {
    return 'Unknown time'
  }
}

const handleClickOutside = (event: Event) => {
  if (showMenu.value) {
    const target = event.target as HTMLElement
    if (!target.closest('.relative')) {
      showMenu.value = false
    }
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>