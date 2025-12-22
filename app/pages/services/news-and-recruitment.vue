<script setup lang="ts">
import Banner from '~/components/Banner.vue'
import Container from '~/components/Container.vue'
import Heading2 from '~/components/typography/Heading2.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import ContactBox from '~/components/ContactBox.vue'
import Skeleton from 'primevue/skeleton'
import { useRecruitmentService } from '~/composables/useRecruitmentService'

useHead({
  title: 'News and Recruitment',
  meta: [
    { name: 'description', content: 'News and Recruitment Opportunities at ACM Cert' }
  ]
})

const { getRecruitmentData } = useRecruitmentService()
const { data, pending } = await getRecruitmentData()
</script>

<template>
  <div>
    <Banner
      :image="data?.heroSection?.image"
    >
      <template #title>{{ data?.heroSection?.title }}</template>
    </Banner>
    <div class="h-5 border-white border-y-2 bg-primary"></div>
    <div class="bg-primary-30">
      <Container class="flex flex-col sm:flex-row gap-x-8 gap-y-4 md:gap-x-12">
        <div class="w-fit sm:whitespace-nowrap">
          <template v-if="pending">
            <Skeleton height="2rem" width="200px" />
          </template>
          <Heading2 v-else class="text-secondary">{{
            data?.data?.title
          }}</Heading2>
        </div>
        <div>
          <template v-if="pending">
            <Skeleton height="100px" class="mb-8" />
            <Skeleton height="2rem" width="800px" class="mb-4" />
            <Skeleton height="80px" class="mb-4" />
            <Skeleton height="2rem" width="800px" class="mb-4" />
            <Skeleton height="80px" class="mb-4" />
          </template>
          <template v-else>
            <Paragraph
              v-html="data?.data?.description"
              class="dark:text-black mb-8"
            >
            </Paragraph>
          </template>
        </div>
      </Container>
    </div>
    <Container>
      <Heading2 class="text-secondary mb-4">Interested? Contact Us! </Heading2>
      <div class="grid grid-cols-1 sm:grid-cols-7 gap-8 md:gap-12">
        <div class="col-span-5">
          <ContactBox />
        </div>
        <div
          class="hidden sm:flex col-span-2 flex-col gap-2 break-all text-neutral"
        >
          <Paragraph>inquiry@acmcertindochina.com</Paragraph>
          <Paragraph>+885 23 6730 888</Paragraph>
          <Paragraph>www.acmcert.com</Paragraph>
          <Paragraph>www.acmcertindochina.com</Paragraph>
        </div>
      </div>
    </Container>
  </div>
</template>

