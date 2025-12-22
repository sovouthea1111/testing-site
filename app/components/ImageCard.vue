<script setup lang="ts">
import Button from './Button.vue'
import Heading2 from './typography/Heading2.vue'
import Paragraph from './typography/Paragraph.vue'
import AppImage from './AppImage.vue'

interface Props {
  buttonLink?: string
  image?: string
  imgAlt?: string
}

defineProps<Props>()
</script>

<template>
  <div
    class="max-w-[16rem] md:max-w-[25rem] bg-white rounded-lg shadow-lg w-full mx-auto"
  >
    <AppImage
      class="rounded-t-lg w-full h-auto"
      :src="image"
      :alt="imgAlt"
      loading="eager"
    />

    <div class="p-5">
      <Heading2 class="mb-2 text-black">
        <slot name="header"></slot>
      </Heading2>
      <div class="mb-3">
        <slot name="paragraph"></slot>
      </div>
      <Button :link="buttonLink">
        <template #text>
          <slot name="button-text"></slot>
        </template>
      </Button>
    </div>
  </div>
</template>

