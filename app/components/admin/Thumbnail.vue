<template>
  <div class="flex items-center">
    <Image
      :src="imageSize"
      size="max-w-md"
      alignment="mx-auto"
      alt="Image"
      loading="lazy"
      decoding="async"
      :image-class="cssImage"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { Image } from 'primevue'
  import { baseURL } from '~/composables/useApiService'

  interface ImageObject {
    [key: string]: string
  }

  interface Props {
    image?: ImageObject | string
    cssImage?: string
    size?: 'xs' | 'md' | 'lg'
  }

  const props = withDefaults(defineProps<Props>(), {
    image: () => ({}),
    cssImage: '',
    size: 'xs'
  })

  const responsiveSize = computed(() => {
    switch (props.size) {
      case 'xs':
        return '300w'
      case 'md':
        return '600w'
      case 'lg':
        return '1200w'
      default:
        return '300w'
    }
  })

  const imgObject = computed<ImageObject>(() => {
    if (!props.image) return {}
    return typeof props.image === 'string'
      ? JSON.parse(props.image)
      : props.image
  })

  const imageSize = computed(() => {
    if (!props.image) return ''
    const image = imgObject.value
    const imagePath = image[responsiveSize.value]
    
    if (!imagePath) {
      return `${baseURL}/images/default.jpg`
    }
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath
    }
    
    return `${baseURL}/uploads/${imagePath}`
  })
</script>

<style scoped></style>
