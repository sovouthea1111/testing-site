<script setup lang="ts">
import LinkArrow from './LinkArrow.vue'
import Heading4 from './typography/Heading4.vue'
import AppImage from './AppImage.vue'

interface Props {
  imgSource: string
  imgAlt: string
  link: string
}

defineProps<Props>()
</script>

<template>
  <div class="h-24 w-full shadow-lg md:h-36 flex items-center bg-white">
    <div class="h-full aspect-square">
      <AppImage
        class="h-full w-full object-cover"
        :src="imgSource"
        :alt="imgAlt"
      />
    </div>
    <div class="px-8">
      <Heading4 class="mb-2.5">
        <slot name="heading"></slot>
      </Heading4>
      <LinkArrow :link="`/about-us#${link}`">
        <slot name="linkText"></slot>
      </LinkArrow>
    </div>
  </div>
</template>

