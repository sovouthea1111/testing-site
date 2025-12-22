<script setup lang="ts">
defineProps<{
  isChildContainer?: boolean
}>()
</script>

<template>
  <section
    class="py-12 px-8 md:py-20 md:px-12 max-w-screen-xl"
    :class="{ 'mx-auto': !isChildContainer }"
  >
    <slot></slot>
  </section>
</template>

