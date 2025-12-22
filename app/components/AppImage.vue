<script setup lang="ts">
import { useImageUrl } from '~/composables/useImageUrl'

interface Props {
  src?: string
  alt?: string
  loading?: 'lazy' | 'eager'
}

const props = withDefaults(defineProps<Props>(), {
  src: '',
  alt: '',
  loading: 'lazy'
})

const { getUploadImageUrl } = useImageUrl()

</script>

<template>
  <img
    v-if="src"
    :src="getUploadImageUrl(src)"
    :alt="alt"
    :loading="loading"
  />
</template>

