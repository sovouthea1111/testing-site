<script setup lang="ts">
import NewsAndRecruitment from '~/pages/services/news-and-recruitment.vue'
import DocumentVerification from '~/pages/services/document-verification.vue'

const route = useRoute()
const slug = route.params.slug as string
</script>

<template>
  <div>
    <NewsAndRecruitment v-if="slug === 'news-and-recruitment'" />
    <DocumentVerification v-if="slug === 'document-verification'" />
    <div v-else class="p-10">
      <h1 class="text-2xl font-bold">Service Page: {{ slug }}</h1>
      <p>This is a placeholder for other service pages.</p>
    </div>
  </div>
</template>

