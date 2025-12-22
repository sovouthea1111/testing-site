<script setup lang="ts">
  import { useToast } from 'primevue/usetoast'
  import { onMounted, ref, watch, computed, onUnmounted } from 'vue'
  import Toast from 'primevue/toast'
  import SideBar from '~/components/admin/SideBar.vue'
  import Header from '~/components/admin/Header.vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useDebounce } from '~/composables/useDebounce'

  const props = defineProps({
    messageStatus: {
      type: String,
      default: ''
    },
    messageType: {
      type: String,
      default: ''
    },
    searchUrl: {
      type: String
    }
  })

  const isCollapsed = useCookie('sidebar:collapsed', { default: () => false })
  const isMobileMenuOpen = ref(false)
  const searchValue = ref('')
  const toast = useToast()
  const route = useRoute()
  const router = useRouter()
  const emit = defineEmits(['search-submit', 'search-value-change'])

  const adminCertificationMenus = [
    {
      name: 'Certifications',
      url: '/admin-certification/certifications',
      icon: 'mingcute:certificate-line',
      height: 26,
      width: 26,
      subItems: [
        {
          name: 'Certificate',
          url: '/admin-certification/certificate',
          icon: 'mingcute:certificate-line',
          height: 26,
          width: 26,
          subItems: []
        },
        {
          name: 'Company',
          url: '/admin-certification/company',
          icon: 'mingcute:building-3-line',
          height: 26,
          width: 26,
          subItems: []
        }
      ]
    },
    {
      name: 'Reports',
      url: '/admin-certification/reports',
      icon: 'mingcute:certificate-line',
      height: 26,
      width: 26,
      subItems: [
        {
          name: 'Certificate Suspended',
          url: '/admin-certification/reports/certificate-suspended',
          icon: 'mdi:certificate-outline',
          width: 20,
          height: 20
        }
      ]
    }
  ]

  const menuActive = computed(() => {
    const currentPath = route.path || '/admin'
    const segments = currentPath.split('/').filter(Boolean)
    return segments.length >= 2
      ? segments
          .slice(1)
          .map(s => s.split('?')[0])
          .filter((s): s is string => s !== undefined)
          .map(s => s.replace(/-/g, ' '))
          .map(s => s.charAt(0).toUpperCase() + s.slice(1))
          .join(' / ')
      : 'Dashboard'
  })

  const windowWidth = ref(1024)
  const isMobile = computed(() => windowWidth.value < 768)
  const isTablet = computed(
    () => windowWidth.value >= 768 && windowWidth.value < 1024
  )

  const handleResize = () => {
    if (import.meta.client) {
      windowWidth.value = window.innerWidth
      if (isMobile.value && !isMobileMenuOpen.value) {
        isCollapsed.value = true
      }
    }
  }

  const showToast = (type: string, message: string) => {
    toast.add({
      severity: mapTypeToSeverity(type),
      summary: `${type.charAt(0).toUpperCase() + type.slice(1)} Message`,
      detail: message,
      life: 3000
    })
  }

  const mapTypeToSeverity = (
    type: string
  ): 'success' | 'warn' | 'error' | 'info' => {
    const severityMap: Record<string, 'success' | 'warn' | 'error' | 'info'> = {
      success: 'success',
      warning: 'warn',
      danger: 'error',
      info: 'info'
    }
    return severityMap[type] || 'info'
  }

  const toggleMenu = () => {
    if (isMobile.value) {
      isMobileMenuOpen.value = !isMobileMenuOpen.value
    } else {
      isCollapsed.value = !isCollapsed.value
    }
  }

  const handleOutsideClick = () => {
    if (isMobile.value && isMobileMenuOpen.value) {
      isMobileMenuOpen.value = false
    }
  }

  const debouncedResize = useDebounce(handleResize, 150)

  onMounted(() => {
    if (import.meta.client) {
      windowWidth.value = window.innerWidth
      window.addEventListener('resize', debouncedResize, { passive: true })
    }
  })

  watch(
    [() => props.messageStatus, () => props.messageType],
    ([newMessageStatus, newMessageType]) => {
      if (newMessageStatus && newMessageType) {
        showToast(newMessageType.toString(), newMessageStatus.toString())
      }
    },
    { immediate: true }
  )

  const handleSearch = (value: string) => {
    if (!props.searchUrl) return
    router.push({
      path: props.searchUrl,
      query: { search: value }
    })
  }

  const handleSearchClick = (value: string) => {
    searchValue.value = value
    handleSearch(value)
  }

  onUnmounted(() => {
    if (import.meta.client) {
      window.removeEventListener('resize', debouncedResize)
    }
  })
</script>

<template>
  <Toast position="bottom-right" />
  <div class="flex h-screen relative">
    <div
      v-if="isMobileMenuOpen"
      class="md:hidden fixed inset-0 bg-black bg-opacity-50 z-20"
      @click="handleOutsideClick"
    ></div>

    <div
      v-if="isMobile"
      :class="[
        'absolute z-30 transition-transform duration-300',
        !isMobileMenuOpen ? '-translate-x-full' : 'translate-x-0'
      ]"
    >
      <SideBar
        :isCollapsed="false"
        :customMenuItems="adminCertificationMenus"
      />
    </div>

    <SideBar
      v-else
      :isCollapsed="isCollapsed"
      :customMenuItems="adminCertificationMenus"
    />

    <div class="flex flex-col flex-1">
      <Header
        @search-click="handleSearchClick"
        :isCollapsed="isCollapsed"
        @toggle-menu="toggleMenu"
      >
        <template #breadcrumb>
          <div class="gap-2 flex items-center mt-1 dark:text-white">
            <span class="font-medium">{{ menuActive }}</span>
          </div>
        </template>
      </Header>
      <div class="w-full p-6 overflow-auto">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
  @media (max-width: 767px) {
    .sidebar-mobile-open {
      transform: translateX(0);
    }

    .sidebar-mobile-closed {
      transform: translateX(-100%);
    }
  }
</style>
