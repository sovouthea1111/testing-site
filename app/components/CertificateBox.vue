<script setup lang="ts">
import { Icon } from '@iconify/vue'
import Paragraph from './typography/Paragraph.vue'
import AppImage from './AppImage.vue'
import { ref } from 'vue'

interface Props {
  img: {
    src: string
    loading: 'lazy'
    alt: string
  }
  link?: string
}

withDefaults(defineProps<Props>(), {
  link: '#',
  img: () => ({
    src: '',
    loading: 'lazy',
    alt: '',
  })
})

const isHovered = ref(false)

const onHover = (state: boolean) => {
    isHovered.value = state
}

</script>

<template>
  <div
    @mouseenter="onHover(true)"
    @mouseleave="onHover(false)"
    class="image-card w-full"
  >
    <NuxtLink
      :to="link"
      :class="{ 'pointer-events-none': !link }"
      class="group relative block w-full h-full aspect-square overflow-hidden rounded-xl bg-gray-100 transition-all duration-300"
    >
      <!-- Background Image -->
      <div class="aspect-video sm:aspect-square w-full h-full">
        <AppImage
          class="absolute inset-0 w-full h-full object-cover transition-transform duration-500"
          :class="{
            'scale-110 brightness-75': isHovered,
            'scale-100 brightness-90': !isHovered
          }"
          :src="img.src"
          :alt="img.alt"
        />
      </div>

      <!-- Bottom Text Overlay -->
      <div
        class="absolute bottom-0 left-0 right-0 bg-secondary p-4 transition-all duration-300"
        :class="{
          'translate-y-0': !isHovered,
          'translate-y-full': isHovered
        }"
      >
        <Paragraph class="paragraph-text text-center font-bold text-lg">
          <slot name="text"></slot>
        </Paragraph>
      </div>

      <!-- Hover Content -->
      <div
        class="absolute inset-0 flex items-center justify-center p-6 bg-secondary transition-all duration-300"
        :class="{
          'opacity-100': isHovered,
          'opacity-0': !isHovered
        }"
      >
        <div class="text-center">
          <Paragraph class="paragraph-text font-bold text-lg md:text-xl mb-4">
            <slot name="text"></slot>
          </Paragraph>
          <div
            class="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full hover:bg-gray-100"
          >
            <span class="text-secondary font-bold" style="color: #000000"
              >Learn More</span
            >
            <Icon
              icon="heroicons:arrow-right-20-solid"
              class="w-5 h-5 text-black"
              style="color: #000000"
            />
          </div>
        </div>
      </div>
    </NuxtLink>
  </div>
</template>

<style scoped>
.image-card {
  will-change: transform;
  display: block;
  position: relative;
}
.paragraph-text {
  color: white !important;
}
</style>

