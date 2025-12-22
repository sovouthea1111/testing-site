<script setup lang="ts">
const route = useRoute()
const isAdminCertification = computed(() => route.path.startsWith('/admin-certification'))
const isAdmin = computed(() => route.path.startsWith('/admin') && !route.path.startsWith('/admin-certification'))
const isLogin = computed(() => route.path.startsWith('/login'))
</script>

<template>
  <NuxtLoadingIndicator />
  
  <NuxtLayout :name="isAdminCertification ? 'admin-certification-layout' : isAdmin ? 'admin' : isLogin ? 'blank' : 'default'">
    <NuxtPage />
  </NuxtLayout>
</template>

<style>
/* Prevent FOUC - hide content until styles are loaded */
html {
  visibility: visible;
}
</style>
