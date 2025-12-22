<script setup lang="ts">
definePageMeta({
    layout: false,
    middleware: 'guest'
})
navigateTo('/login', { replace: true })
</script>

<template>
    <div></div>
</template>
