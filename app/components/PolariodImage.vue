<script setup lang="ts">
import { useImageUrl } from '~/composables/useImageUrl'

defineProps<{
  src?: string
  alt?: string
}>()

const { getUploadImageUrl } = useImageUrl()
</script>

<template>
  <div
    class="px-2 pt-2 pb-8 max-h-64 max-w-[16rem] aspect-square bg-black-15 shadow-lg"
  >
    <img
      class="h-full object-cover w-full"
      :src="getUploadImageUrl(src)"
      :alt="alt"
      loading="lazy"
    />
  </div>
</template>

