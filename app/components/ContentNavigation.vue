<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { TabGroup, TabList, Tab } from '@headlessui/vue'

interface Props {
  tabs: string[]
}

const props = defineProps<Props>()

const selectedIndex = ref(0)
const isFixed = ref(false)
const originalPosition = ref(0)
const tabsRef = ref<HTMLElement | null>(null)
const isManualChange = ref(false)

const topOffset = 100 // Offset value in pixels

const formatTabText = computed(() => {
  return (tab: string): string => {
    return tab.replace(/-/g, ' ').toUpperCase().trim()
  }
})

const getTabHref = computed(() => {
  return (tab: string): string => {
    return '#' + tab.toLowerCase().replace(/\s+/g, '-').trim()
  }
})

const checkActiveSection = () => {
  if (isManualChange.value || !props.tabs || props.tabs.length === 0) return

  const scrollPosition = window.scrollY + topOffset + 50 // Add buffer for the header height

  // Build array of section positions with safer processing
  const sections = props.tabs.map((tab, index) => {
    const sectionId = getTabHref.value(tab).substring(1)
    const element = document.getElementById(sectionId)

    if (!element) return null

    const rect = element.getBoundingClientRect()
    const top = window.scrollY + rect.top
    const bottom = top + element.offsetHeight

    return { index, top, bottom }
  }).filter(section => section !== null) // Filter out null entries

  // If no valid sections found, exit early
  if (sections.length === 0) return

  // Check if any section is currently in view
  for (const section of sections) {
    if (!section) continue

    // If section is currently in view
    if (scrollPosition >= section.top && scrollPosition < section.bottom) {
      if (selectedIndex.value !== section.index) {
        selectedIndex.value = section.index
      }
      return
    }
  }

  // If no section is in view, find the closest one
  let closestSection = sections[0]
  let minDistance = Infinity

  for (const section of sections) {
    if (!section) continue

    const distance = Math.min(
      Math.abs(section.top - scrollPosition),
      Math.abs(section.bottom - scrollPosition)
    )

    if (distance < minDistance) {
      minDistance = distance
      closestSection = section
    }
  }

  // Check if closestSection is valid before accessing its properties
  if (closestSection && selectedIndex.value !== closestSection.index) {
    selectedIndex.value = closestSection.index
  }
}

const handleScroll = () => {
  if (!tabsRef.value) return
  const currentScrollY = window.scrollY
  const tabsPosition = originalPosition.value - topOffset

  // Set fixed state based on scroll position
  isFixed.value = currentScrollY >= tabsPosition

  // Check which section should be active
  checkActiveSection()
}

const handleTabChange = (index: number) => {
  // Set this to prevent scroll handler from interfering
  isManualChange.value = true
  selectedIndex.value = index

  // Get the current tab's href
  const currentTab = props.tabs[index]
  if (!currentTab) {
    isManualChange.value = false
    return
  }

  const href = getTabHref.value(currentTab)

  // Remove the # from the href to get the element id
  const targetId = href.substring(1)
  const targetElement = document.getElementById(targetId)

  if (targetElement) {
    const tabsHeight = 40 // Height of the tabs
    const elementPosition = targetElement.getBoundingClientRect().top
    const offsetPosition =
      elementPosition + window.pageYOffset - (tabsHeight + topOffset)

    // Smooth scroll to the element
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    })

    // Reset manual change flag after scrolling animation likely completes
    setTimeout(() => {
      isManualChange.value = false
    }, 1000)
  } else {
    // If element not found, reset the flag immediately
    isManualChange.value = false
  }
}

onMounted(() => {
  if (tabsRef.value) {
    originalPosition.value = tabsRef.value.offsetTop
    handleScroll()
  }

  // Add scroll event listener
  window.addEventListener('scroll', handleScroll, { passive: true })

  // Handle initial URL hash if present
  if (window.location.hash) {
    const hash = window.location.hash.substring(1)
    const tabIndex = props.tabs.findIndex(tab =>
      getTabHref.value(tab).substring(1) === hash
    )
    if (tabIndex !== -1 && tabIndex < props.tabs.length) {
      selectedIndex.value = tabIndex

      // Use setTimeout to ensure the DOM is ready
      setTimeout(() => {
        const targetElement = document.getElementById(hash)
        if (targetElement) {
          const tabsHeight = 40
          const elementPosition = targetElement.getBoundingClientRect().top
          const offsetPosition =
            elementPosition + window.pageYOffset - (tabsHeight + topOffset)

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          })
        }
      }, 300)
    }
  }
  setTimeout(checkActiveSection, 500)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <div
    ref="tabsRef"
    :class="[
      'w-full bg-primary z-10 transition-all duration-300',
      isFixed ? 'fixed top-[80px] md:top-[100px] left-0 right-0 shadow-lg' : 'relative'
    ]"
  >
    <TabGroup :selectedIndex="selectedIndex" @change="handleTabChange">
      <TabList
        class="w-full flex overflow-x-auto scrollbar-hide whitespace-nowrap p-2 gap-1"
      >
        <Tab
          v-for="(tab, index) in tabs"
          as="template"
          :key="index"
          v-slot="{ selected }"
        >
          <a
            :href="getTabHref(tab)"
            @click.prevent="handleTabChange(index)"
            :class="[
              'w-full rounded-lg py-2.5 px-4 text-m-p md:text-d-p font-semibold leading-5 text-center flex lg:text-justify justify-center items-center',
              selected
                ? 'bg-white text-primary'
                : 'hover:bg-white-30 text-white'
            ]"
          >
            {{ formatTabText(tab) }}
          </a>
        </Tab>
      </TabList>
    </TabGroup>
  </div>
</template>
<style>
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>

