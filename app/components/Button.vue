<script setup lang="ts">
defineProps<{
  link?: string
  loading?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{
  click: [event: Event]
}>()

const handleClick = (event: Event) => {
  emit('click', event)
}
</script>

<template>
  <span class="transition-all flex items-center">
    <NuxtLink
      v-if="link"
      :to="link"
      class="text-white bg-primary font-medium rounded-md px-2.5 py-1.5 md:px-5 md:py-3 text-center inline-flex space-x-1 md:space-x-3 items-center"
      :class="{
        'pointer-events-none': !link || loading,
        'opacity-75': loading
      }"
    >
      <Paragraph :isSmall="true" class="m-0 text-white">
        <slot name="text"></slot>
      </Paragraph>
      <svg
        v-if="!loading"
        class="hover-active transition-all w-2.5 md:w-4"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fill-rule="evenodd"
          d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
          clip-rule="evenodd"
        />
      </svg>
      <div
        v-else
        class="w-2.5 h-2.5 md:w-4 md:h-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
      ></div>
    </NuxtLink>
    <button
      v-else
      @click.prevent="handleClick"
      type="button"
      :disabled="disabled"
      class="text-white bg-primary font-medium rounded-md px-2.5 py-1.5 md:px-5 md:py-3 text-center inline-flex space-x-1 md:space-x-3 items-center"
      :class="{ 'opacity-75': disabled || loading }"
    >
      <Paragraph :isSmall="true" class="m-0 text-white">
        <slot name="text"></slot>
      </Paragraph>
      <svg
        v-if="!loading"
        class="hover-active transition-all w-2.5 md:w-4"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fill-rule="evenodd"
          d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
          clip-rule="evenodd"
        />
      </svg>
      <div
        v-else
        class="w-2.5 h-2.5 md:w-4 md:h-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
      ></div>
    </button>
  </span>
</template>

<style scoped>
.hover-active {
  transition: transform 0.2s;
}

button:hover .hover-active,
a:hover .hover-active {
  transform: translateX(0.3rem);
}

button:hover,
a:hover {
  filter: brightness(1.1);
}
</style>

