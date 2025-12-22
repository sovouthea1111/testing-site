<script setup lang="ts">
  import { Icon } from '@iconify/vue'
  import { ref, computed } from 'vue'

  const props = defineProps({
    expireCertificate: {
      type: Object,
      default: () => ({})
    }
  })

  const displayLimit = ref(4)
  const isLoading = ref(false)
  const showLoadingSpinner = ref(false)

  const showingAll = computed(() => {
    const totalItems = props.expireCertificate.data?.length || 0
    return displayLimit.value >= totalItems && totalItems > 0
  })

  const displayedNotifications = computed(() => {
    return props.expireCertificate.data?.slice(0, displayLimit.value) || []
  })

  const remainingCount = computed(() => {
    const total = props.expireCertificate.data?.length || 0
    return Math.max(0, total - displayLimit.value)
  })

  const loadMore = async () => {
    if (isLoading.value) return

    isLoading.value = true
    showLoadingSpinner.value = true

    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800))
      displayLimit.value += 4
    } finally {
      isLoading.value = false
      showLoadingSpinner.value = false
    }
  }
</script>

<template>
  <main
    class="max-w-md mx-auto bg-white rounded-xl overflow-hidden flex flex-col h-full"
  >
    <!-- Fixed Header -->
    <header class="px-4 py-3 flex justify-between items-center border-b">
      <h1 class="text-lg font-medium text-black">Notifications</h1>
      <!--            <div-->
      <!--                class="text-green-600 text-sm font-medium hover:text-green-700 transition-colors"-->
      <!--            >-->
      <!--                Mark all as read-->
      <!--            </div>-->
    </header>

    <!-- Scrollable Content -->
    <div class="overflow-y-auto flex-1">
      <!-- Today Section -->
      <section aria-label="Today's Notifications" class="px-4 py-2 bg-gray-50">
        <h2 class="text-sm text-gray-500">Today</h2>
      </section>

      <!-- Notifications List -->
      <section aria-label="Notification List">
        <ul role="list" class="divide-y">
          <li
            v-for="(certificate, index) in displayedNotifications"
            :key="index"
            class="p-4 hover:bg-gray-50 transition-colors"
          >
            <article class="flex space-x-3">
              <div class="flex-shrink-0">
                <div
                  class="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center"
                  aria-hidden="true"
                >
                  <Icon icon="weui:time-outlined" class="w-[18px] h-[18px]" />
                </div>
              </div>
              <div class="flex-1">
                <header class="flex items-center justify-between">
                  <h3 class="text-sm font-medium text-gray-900">
                    {{ certificate.company_name }}
                  </h3>
                  <time
                    datetime="2024-01-06T12:00"
                    class="text-sm text-gray-500"
                  >
                    7h ago
                  </time>
                </header>
                <p class="mt-1 text-sm text-gray-500">
                  The Certificate Number
                  <span class="font-medium text-green-600"
                    >`` {{ certificate.certificate_number }} ``</span
                  >
                  <span class="text-red-600">
                    expires on {{ certificate.expiry_date }}</span
                  >. Please take appropriate action to initiate.
                </p>
              </div>
            </article>
          </li>
        </ul>
      </section>

      <!-- Load More Section -->
      <footer
        v-if="
          !showingAll && props.expireCertificate.data?.length > displayLimit
        "
        class="px-4 py-3 bg-gray-50 text-center"
      >
        <button
          @click="loadMore"
          :disabled="isLoading"
          class="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <template v-if="showLoadingSpinner">
            <Icon
              icon="eos-icons:loading"
              class="w-4 h-4 animate-spin"
              aria-hidden="true"
            />
            Loading...
          </template>
          <template v-else>
            View {{ remainingCount }} more notifications
          </template>
        </button>
      </footer>

      <!-- No More Notifications -->
      <footer
        v-else-if="showingAll && props.expireCertificate.data?.length > 0"
        class="px-4 py-3 bg-gray-50 text-center"
      >
        <p class="text-sm text-gray-500">No more notifications</p>
      </footer>
    </div>
  </main>
</template>

<style scoped>
  .animate-spin {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
</style>
