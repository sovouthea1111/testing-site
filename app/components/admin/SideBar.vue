<script setup lang="ts">
import ACMCertLogo from '~/components/ACMCertLogo.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import { menus } from '~/components/admin/store/menuItems'
import { Icon } from '@iconify/vue'
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDebounce } from '~/composables/useDebounce'

interface MenuItem {
  name: string
  url: string
  icon: string
  width: number
  height: number
  subItems?: MenuItem[]
}

const props = defineProps({
  isCollapsed: Boolean,
  customMenuItems: {
    type: Array as () => MenuItem[],
    default: null
  }
})

const expandedMenus = ref<Set<string>>(new Set())
const route = useRoute()
const currentRoute = computed(() => route.path || '/admin')
const menuItems = computed(() => props.customMenuItems || menus)
const windowWidth = ref(1024)

const isMobile = computed(() => windowWidth.value < 768)
const isTablet = computed(() => windowWidth.value >= 768 && windowWidth.value < 1024)

const effectiveCollapse = computed(() => {
  if (isMobile.value) {
    return false
  }
  return props.isCollapsed
})

const handleResize = () => {
  if (process.client) {
    windowWidth.value = window.innerWidth
  }
}

const debouncedResize = useDebounce(handleResize, 150)

onMounted(() => {
  if (process.client) {
    windowWidth.value = window.innerWidth
    const savedExpandedMenus = localStorage.getItem('expandedMenus')
    if (savedExpandedMenus) {
      expandedMenus.value = new Set(JSON.parse(savedExpandedMenus))
    }
    window.addEventListener('resize', debouncedResize, { passive: true })
    handleResize()
  }
})

onUnmounted(() => {
  if (process.client) {
    window.removeEventListener('resize', debouncedResize)
  }
})

const toggleSubMenu = (itemUrl: string) => {
  if (expandedMenus.value.has(itemUrl)) {
    expandedMenus.value.delete(itemUrl)
  } else {
    expandedMenus.value.clear()
    expandedMenus.value.add(itemUrl)
  }
  if (process.client) {
    localStorage.setItem(
      'expandedMenus',
      JSON.stringify([...expandedMenus.value])
    )
  }
}

const isActiveRoute = (url: string) => {
  if (url === '/admin' && currentRoute.value === '/admin') {
    return true
  }
  return url !== '/admin' && currentRoute.value.startsWith(url)
}

const isSubMenuActive = (item: MenuItem) => {
  if (!item.subItems) return false
  return item.subItems.some(subItem => isActiveRoute(subItem.url))
}
</script>

<template>
  <div
    class="h-screen overflow-hidden flex flex-col bg-white dark:bg-gray-900 border-b-0 shadow-md transition-all duration-300 scrollbar-hide overflow-y-auto"
    :class="{
      'w-3/4 max-sm:w-64': isMobile,
      'w-20': isTablet && effectiveCollapse,
      'w-64': isTablet && !effectiveCollapse,
      'w-24': !isMobile && !isTablet && effectiveCollapse,
      'lg:w-1/5': !isMobile && !isTablet && !effectiveCollapse
    }">
    <!-- Logo and Title -->
    <div
      class="flex flex-row justify-center h-20 gap-4 py-2 items-center border-b shadow-md border-gray-200 dark:border-gray-900">
      <ACMCertLogo class="contrast-100 dark:bg-white/80 dark:backdrop-blur-sm rounded-lg p-1" />
      <Paragraph v-if="!props.isCollapsed || isMobile" class="text-gray-900 dark:text-white font-semibold">
        ACM Indochina
      </Paragraph>
    </div>

    <!-- Navigation Menu -->
    <div class="flex flex-col gap-4 mt-12 overflow-y-auto overflow-x-hidden px-6 bg-white dark:bg-gray-900">
      <div v-for="item in menuItems" :key="item.url" class="flex flex-col">
        <!-- Menu Item with Dropdown -->
        <template v-if="item.subItems && item.subItems.length > 0">
          <div @click="!props.isCollapsed || isMobile ? toggleSubMenu(item.url) : null"
            class="flex flex-row gap-2 items-center py-1 rounded cursor-pointer transition-all duration-200 group"
            :class="[
              isActiveRoute(item.url) || isSubMenuActive(item)
                ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700',
              props.isCollapsed ? 'p-1' : 'pl-2'
            ]">
            <Icon :icon="item.icon" :width="item.width" :height="item.height" :class="isActiveRoute(item.url) || isSubMenuActive(item)
              ? 'text-gray-900 dark:text-white'
              : 'text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white'
              " />
            <template v-if="!props.isCollapsed || isMobile">
              <span class="text-[1.05rem] font-medium mt-1 truncate flex-grow">
                {{ item.name }}
              </span>
              <Icon icon="mdi:chevron-down" class="transition-transform duration-200 mr-2" :class="[
                expandedMenus.has(item.url) ? 'rotate-180' : '',
                'text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white'
              ]" width="20" height="20" />
            </template>
          </div>

          <!-- Dropdown Submenu -->
          <div v-if="!props.isCollapsed || isMobile" class="overflow-hidden transition-all duration-300 ease-in-out"
            :class="expandedMenus.has(item.url)
              ? 'max-h-96 opacity-100'
              : 'max-h-0 opacity-0'
              ">
            <div class="flex flex-col space-y-1 mt-1">
              <NuxtLink v-for="subItem in item.subItems" :key="subItem.url" :to="subItem.url"
                class="flex flex-row gap-2 items-center py-1 pl-10 rounded transition-colors duration-200 group" :class="isActiveRoute(subItem.url)
                  ? 'bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  ">
                <Icon :icon="subItem.icon" :width="subItem.width" :height="subItem.height" :class="isActiveRoute(subItem.url)
                  ? 'text-gray-900 dark:text-white'
                  : 'text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white'
                  " />
                <span class="text-[1rem] font-medium mt-1 truncate">
                  {{ subItem.name }}
                </span>
              </NuxtLink>
            </div>
          </div>
        </template>

        <!-- Direct Link Item (No Subitems) -->
        <template v-else>
          <NuxtLink :to="item.url"
            class="flex flex-row gap-2 items-center py-1 rounded cursor-pointer transition-all duration-200 group"
            :class="[
              isActiveRoute(item.url)
                ? 'bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700',
              props.isCollapsed ? 'p-1' : 'pl-2'
            ]">
            <Icon :icon="item.icon" :width="item.width" :height="item.height" :class="isActiveRoute(item.url)
              ? 'text-gray-900 dark:text-white'
              : 'text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white'
              " />
            <template v-if="!props.isCollapsed || isMobile">
              <span class="text-[1.05rem] font-medium mt-1 truncate flex-grow">
                {{ item.name }}
              </span>
            </template>
          </NuxtLink>
        </template>
      </div>
    </div>
  </div>
</template>

<style>
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
