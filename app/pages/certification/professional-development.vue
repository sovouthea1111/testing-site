<script setup lang="ts">
import Banner from '~/components/Banner.vue'
import ContentNavigation from '~/components/ContentNavigation.vue'
import Container from '~/components/Container.vue'
import TableContent from '~/components/TableContent.vue'
import Heading2 from '~/components/typography/Heading2.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import InterestedSection from '~/components/InterestedSection.vue'
import AppImage from '~/components/AppImage.vue'
import { useProfessionalDevelopmentService } from '~/composables/useProfessionalDevelopmentService'

useHead({
  title: 'Professional Development',
  meta: [
    { name: 'description', content: 'Personal Professional Development Certification' }
  ]
})

const { getProfessionalDevelopmentData } = useProfessionalDevelopmentService()
const { data: professionalData, error } = await getProfessionalDevelopmentData()

const tabs = computed(() => professionalData.value?.tab || [])
const heroSection = computed(() => {
  const hero = professionalData.value?.heroSection
  return Array.isArray(hero) ? hero[0] : hero
})
const contentData = computed(() => professionalData.value?.data || [])
</script>

<template>
  <div>
    <Banner :image="heroSection?.image">
      <template #title>{{ heroSection?.title }}</template>
      <template #subtitle>{{ heroSection?.description }}</template>
    </Banner>

    <!-- Show error state -->
    <div v-if="error" class="text-center py-8 text-red-600">
      Failed to fetch professional development data
    </div>

    <!-- Show content -->
    <template v-else>
      <ContentNavigation :tabs="tabs as any" />
      <Container class="grid grid-cols-1 gap-8 md:gap-12 sm:grid-cols-7">
        <div class="sm:col-span-5">
          <section
            v-for="(item, index) in contentData"
            :key="index"
            :id="item.url.toLowerCase().replaceAll(' ', '-')"
            class="mb-12 md:mb-20 content"
          >
            <Heading2 class="font-bold text-secondary mb-4">
              {{ item.title }}
            </Heading2>
            <Paragraph
              class="font-semibold text-neutral"
              v-html="item.paragraph"
            >
            </Paragraph>
          </section>
          <section class="grid grid-cols-2 gap-12 md:gap-20 w-fit">
            <AppImage src="AIA-logo.png" alt="AIA logo" />
            <AppImage src="IQM-logo.png" alt="IQM logo" />
          </section>
        </div>
        <TableContent
          :isProfessional="true"
          class="hidden sm:block sm:col-span-2"
        />
      </Container>
    </template>
    <!-- Interested Section -->
    <section id="contacts" class="bg-secondary scroll-mt-10 md:scroll-mt-16">
      <InterestedSection />
    </section>
  </div>
</template>

<style scoped>
.content {
  scroll-margin-top: 8rem;
}
</style>
