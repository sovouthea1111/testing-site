<script setup lang="ts">
  import { Link } from '@inertiajs/vue3'
  import { Button } from 'primevue'

  const props = defineProps({
    url: {
      type: String,
      default: ''
    }
  })
</script>

<template>
  <Link :href="props.url">
    <Button raised icon="pi pi-plus" label="Create" />
  </Link>
</template>

<style scoped></style>
