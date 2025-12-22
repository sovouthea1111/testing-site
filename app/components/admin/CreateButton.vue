<script setup lang="ts">
  import { Button } from 'primevue'

  const props = defineProps({
    url: {
      type: String,
      default: ''
    }
  })
</script>

<template>
  <NuxtLink :to="props.url">
    <Button raised icon="pi pi-plus" label="Create" />
  </NuxtLink>
</template>

<style scoped></style>
