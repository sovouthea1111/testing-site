<script setup lang="ts">
import Container from './Container.vue'
import Heading1 from './typography/Heading1.vue'
import Skeleton from 'primevue/skeleton'
import { computed, ref, watch } from 'vue'
import { useImageUrl } from '~/composables/useImageUrl'

const { getUploadImageUrl, getStaticImageUrl } = useImageUrl()

interface ImageObject {
  [key: string]: string
}

interface Props {
  image?: ImageObject | string
  isFull?: boolean
  size?: 'xs' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  image: () => ({}),
  isFull: false,
  size: 'lg'
})

const isLoading = ref(true)

const responsiveSize = computed(() => {
  const sizeMap = {
    xs: '300w',
    md: '600w',
    lg: '1200w'
  }
  return sizeMap[props.size] || '1200w'
})

const imgPath = computed(() => {
  if (!props.image) return ''

  if (typeof props.image === 'string') {
    return getStaticImageUrl(props.image)
  }

  const image = props.image as ImageObject
  const imagePath = image[responsiveSize.value]
  return imagePath ? getUploadImageUrl(imagePath) : ''
})


const handleImageLoad = () => {
  isLoading.value = false
}

const handleImageError = () => {
  isLoading.value = false
}

watch(
  () => props.image,
  () => {
    isLoading.value = true
  },
  { deep: true }
)
</script>

<template>
  <div
    ref="bgBanner"
    :class="[
      { 'banner-full': isFull },
      'relative w-full h-[40vh] md:h-[70vh] group'
    ]"
  >
    <Skeleton
      v-if="isLoading"
      class="absolute inset-0"
      width="100%"
      height="100%"
      borderRadius="0"
    />

    <img
      v-if="imgPath"
      width="1200"
      height="430"
      :src="imgPath"
      alt="Banner Image"
      :class="[
        'w-full h-full object-cover object-center transition-all duration-500',
        { 'opacity-0': isLoading }
      ]"
      loading="lazy"
      @load="handleImageLoad"
      @error="handleImageError"
    />

    <div
      v-show="!isLoading"
      class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none"
    ></div>

    <div
      class="absolute bottom-0 left-0 right-0 p-6 max-sm:p-4 lg:p-8 text-white z-10 transition-all duration-300"
    >
      <Container class="flex flex-col">
        <div v-if="isLoading" class="mb-2">
          <Skeleton
            width="60%"
            height="3rem"
            class="mb-2"
            borderRadius="0.5rem"
          />
        </div>
        <Heading1
          v-else-if="$slots.title"
          class="mb-2 text-center md:text-left drop-shadow-lg"
        >
          <slot name="title"></slot>
        </Heading1>

        <template v-if="isLoading">
          <Skeleton
            width="80%"
            height="1.5rem"
            class="mb-1"
            borderRadius="0.5rem"
          />
          <Skeleton width="70%" height="1.5rem" borderRadius="0.5rem" />
        </template>
        <p
          v-else-if="$slots.subtitle"
          class="text-sm lg:text-base opacity-90 max-w-2xl line-clamp-2 drop-shadow-md text-center md:text-left"
        >
          <slot name="subtitle"></slot>
        </p>

        <div v-if="!isLoading && $slots.body">
          <slot name="body"></slot>
        </div>
      </Container>
    </div>
  </div>
</template>

<style scoped>
.banner-full {
  @apply h-screen -mt-16 md:-mt-24;
}

.banner-full .banner-content {
  @apply justify-center pt-28 md:pt-44;
}
</style>

