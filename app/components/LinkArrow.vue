<script setup lang="ts">
import { Icon } from '@iconify/vue'

defineProps<{
  link?: string
}>()
</script>

<template>
  <NuxtLink
    :to="link"
    class="group inline-flex items-center space-x-2 text-primary transition-all hover:brightness-110"
  >
    <Paragraph class="mb-0">
      <slot>Learn more</slot>
    </Paragraph>
    <Icon
      class="w-2.5 md:w-4 transition-transform group-hover:translate-x-1"
      icon="ph:arrow-right-bold"
    />
  </NuxtLink>
</template>

