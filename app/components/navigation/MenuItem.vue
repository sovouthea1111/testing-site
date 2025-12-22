<script setup lang="ts">
import { useRoute } from 'vue-router';

const props = defineProps({
  link: {
    type: String,
    default: ''
  },
  name: String,
  isDropdown: Boolean,
  isFooterMenu: Boolean,
  none: Boolean
});

const route = useRoute();

const isActive = (url: string) => {
  return route.path === url;
};
</script>

<template>
  <ul>
    <li class="transition-all" :class="{ footerMenu: isFooterMenu }">
      <NuxtLink
        :to="link"
        class="transition-all"
        :class="[
          { active: isActive(link) },
          { dropdown: isDropdown },
          { 'pointer-events-none': !link },
          { default: !(isDropdown || isFooterMenu || none) }
        ]"
      >
        {{ name }}
      </NuxtLink>
    </li>
  </ul>
</template>

<style scoped>
.default {
  @apply block hover:text-white hover:bg-primary rounded-lg font-semibold text-m-p md:text-d-p sm:p-0 sm:border-0 px-5 py-2 border-b sm:hover:bg-white sm:hover:text-primary;
}

.dropdown {
  @apply block hover:text-white hover:bg-primary px-4 py-2 font-normal text-m-p-s md:text-d-p-s;
}

.footerMenu {
  @apply block text-m-p font-semibold text-black hover:text-primary md:text-d-p;
}
.active {
  color: rgb(164, 203, 60);
}
</style>

