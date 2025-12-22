<script setup lang="ts">
import { ref } from 'vue';
import { Icon } from '@iconify/vue';

defineProps({
  name: String,
  uniqueID: String,
  isFooterSubmenu: Boolean
});

const element = ref<HTMLElement | null>(null);
const isOpen = ref(false);

function onClick() {
  isOpen.value = !isOpen.value;
  if (element.value) {
    element.value.classList.toggle('on-click');
  }
}
</script>

<template>
  <li ref="element">
    <button
      class="transition-all"
      :class="[
        { footerSubmenu: isFooterSubmenu },
        { submenu: !isFooterSubmenu }
      ]"
      @click="onClick"
    >
      {{ name }}
      <Icon
        class="ml-1 md:ml-3 transition-all icon"
        icon="majesticons:chevron-up-line"
        :rotate="2"
      />
    </button>
    <!-- Dropdown menu -->
    <div
      v-show="isOpen"
      class="dropdownActive absolute z-10 bg-white divide-y divide-gray-100 rounded-lg drop-shadow-lg"
    >
      <ul class="py-2 text-black" aria-labelledby="dropdownLargeButton">
        <slot></slot>
      </ul>
    </div>
  </li>
</template>

<style scoped>
.submenu {
  @apply flex text-m-p md:text-d-p items-center justify-between w-full font-semibold sm:p-0 sm:border-0 px-5 py-2 border-b hover:bg-primary rounded-lg hover:text-white sm:hover:bg-white sm:hover:text-primary relative;
}

.footerSubmenu {
  @apply flex text-m-p font-semibold items-center h-full hover:text-primary text-black sm:h-auto;
}

.on-click .icon {
  transform: rotate(180deg);
}
</style>

