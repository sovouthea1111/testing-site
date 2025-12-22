<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const linkHref = computed(() =>
  route.path.startsWith('/admin') ? '/admin' : '/'
);
</script>

<template>
  <NuxtLink :to="linkHref" class="block md:w-14 md:h-14 w-9 h-9">
    <img
      src="/images/ACMCert-logo.png"
      alt="ACM"
      class="w-full h-full object-cover"
    />
  </NuxtLink>
</template>

