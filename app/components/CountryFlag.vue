<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    countryCode: string
    countryName?: string
    size?: 'small' | 'medium' | 'large'
  }>(),
  {
    countryName: '',
    size: 'medium'
  }
)

const flagUrl = computed(() => {
  return `https://flagcdn.com/${props.countryCode.toLowerCase()}.svg`
})

const handleError = (e: Event) => {
  const target = e.target as HTMLImageElement
  // TODO: Add fallback image asset
  target.style.visibility = 'hidden'
}
</script>

<template>
  <img
    :src="flagUrl"
    :alt="`${countryName} flag`"
    :class="['country-flag', size]"
    @error="handleError"
  />
</template>

<style scoped>
.country-flag {
  object-fit: contain;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
}

.country-flag.small {
  width: 24px;
  height: 16px;
}

.country-flag.medium {
  width: 32px;
  height: 24px;
}

.country-flag.large {
  width: 48px;
  height: 32px;
}
</style>

