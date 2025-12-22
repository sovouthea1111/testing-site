<script setup lang="ts">
import MenuItem from '~/components/navigation/MenuItem.vue'

const props = defineProps<{
  isEnvironmental?: boolean
  isOccupation?: boolean
  isProfessional?: boolean
  isQuality?: boolean
  isInformation?: boolean
  isFoodSafety?: boolean
}>()

const menuItems = [
  {
    name: 'Environmental Management',
    link: '/certification/environmental-management',
    isActive: props.isEnvironmental
  },
  {
    name: 'Occupation Health and Safety Management',
    link: '/certification/occupation-safety-management',
    isActive: props.isOccupation
  },
  {
    name: 'Personal Professional Development',
    link: '/certification/professional-development',
    isActive: props.isProfessional
  },
  {
    name: 'Quality Management',
    link: '/certification/quality-management',
    isActive: props.isQuality
  },
  {
    name: 'Information Security Management',
    link: '/certification/info-security-management',
    isActive: props.isInformation
  },
  {
    name: 'Food Safety Management',
    link: '/certification/food-safety-management',
    isActive: props.isFoodSafety
  }
]
</script>

<template>
  <div
    ref="contentTable"
    class="inline-flex sticky sm:top-32 md:top-44 p-4 list-none flex-col bg-secondary rounded-lg w-full h-fit"
  >
    <MenuItem class="text-white" name="Certificate" />
    <ul
      class="text-m-p-s space-y-4 mt-4 text-white font-medium md:text-d-p-s"
    >
      <MenuItem
        v-for="item in menuItems"
        :key="item.link"
        class="hover:text-primary hover:underline"
        :class="{ 'underline text-primary decoration-primary': item.isActive }"
        :none="true"
        :name="item.name"
        :link="item.link"
      />
    </ul>
  </div>
</template>

