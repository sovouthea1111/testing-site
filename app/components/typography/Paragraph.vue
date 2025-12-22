<script>
  export default {
    props: {
      isSmall: Boolean,
      isXS: Boolean
    },
    setup() {
      return {}
    }
  }
</script>

<template>
  <p
    class="text-default rich-content"
    :class="[
      { 'text-sm': isSmall },
      { 'text-xs': isXS },
      { 'text-default': !(isSmall || isXS) }
    ]"
  >
    <span
      v-if="!$slots.default?.().filter(node => node.type === 'html')?.length"
    >
      <slot></slot>
    </span>
    <slot v-else></slot>
  </p>
</template>

<style scoped>
  .text-default {
    @apply text-m-p md:text-d-p font-semibold;
  }
  .text-sm {
    @apply text-m-p-s md:text-d-p-s font-medium;
  }
  .text-xs {
    @apply text-m-p-xs md:text-d-p-xs font-medium;
  }

  .rich-content :deep(h1) {
    @apply text-m-h1 md:text-d-h1 mb-4;
  }
  .rich-content :deep(h2) {
    @apply text-m-h2 md:text-d-h2 mb-3;
  }
  .rich-content :deep(h3) {
    @apply text-m-h3 md:text-d-h3 mb-2;
  }
  .rich-content :deep(p) {
    @apply text-m-p md:text-d-p mb-4;
  }
</style>
