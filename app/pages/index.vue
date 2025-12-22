<script setup lang="ts">
import { computed } from 'vue'
import Heading1 from '~/components/typography/Heading1.vue'
import Heading2 from '~/components/typography/Heading2.vue'
import Heading3 from '~/components/typography/Heading3.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import ActionCard from '~/components/ActionCard.vue'
import Container from '~/components/Container.vue'
import CertificateBox from '~/components/CertificateBox.vue'
import Button from '~/components/Button.vue'
import Skeleton from 'primevue/skeleton'
import ImageCard from '~/components/ImageCard.vue'
import { useAboutService } from '~/composables/useAboutService'
import { useCertificateService } from '~/composables/useCertificateService'

useHead({
  title: 'ACM Certification | ISO Certification Services in Indochina | Quality Management',
  meta: [
    { name: 'description', content: 'Learn about ACM Certification Body, a leading provider of ISO certification services in Indochina. Our expertise, values, and commitment to quality.' },
    { name: 'keywords', content: 'certification, ISO, management, quality, environment, safety, standards, assessment' },
    { name: 'author', content: 'ACM Certification Body' },
    { name: 'og:title', content: 'ACM Certification | ISO Certification Services in Indochina | Quality Management' },
    { name: 'og:description', content: 'Learn about ACM Certification Body, a leading provider of ISO certification services in Indochina. Our expertise, values, and commitment to quality.' },
    { name: 'og:image', content: 'https://www.acmcertindochina.com/images/ACMCert-logo.png' },
    { name: 'og:url', content: 'https://www.acmcertindochina.com' },
    { name: 'og:type', content: 'website' },
    { name: 'og:site_name', content: 'ACM Certification Body' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'ACM Certification | ISO Certification Services in Indochina | Quality Management' },
    { name: 'twitter:description', content: 'Learn about ACM Certification Body, a leading provider of ISO certification services in Indochina. Our expertise, values, and commitment to quality.' },
    { name: 'twitter:image', content: 'https://www.acmcertindochina.com/images/ACMCert-logo.png' },
    { name: 'twitter:url', content: 'https://www.acmcertindochina.com' },
    { name: 'twitter:site', content: 'ACM Certification Body' },
    { name: 'twitter:creator', content: 'ACM Certification Body' },
    { name: 'twitter:image:alt', content: 'ACM Certification Body' },
    { name: 'twitter:image:width', content: '1200' },
    { name: 'twitter:image:height', content: '630' },
    { name: 'twitter:image:type', content: 'image/png' },
    { name: 'twitter:image:size', content: '1200x630' },
    { name: 'twitter:image:url', content: 'https://www.acmcertindochina.com/images/ACMCert-logo.png' },
    { name: 'twitter:image:secure_url', content: 'https://www.acmcertindochina.com/images/ACMCert-logo.png' },
  ]
})

const { getAboutUs } = useAboutService()
const { getCertificates } = useCertificateService()

const { data: aboutData, pending: aboutLoading } = await getAboutUs()
const { data: certificateData, pending: certificateLoading } = await getCertificates()

const aboutItems = computed(() => ({
  hero: aboutData.value?.data[6],
  imageCard: aboutData.value?.data[7],
  actions: aboutData.value?.data.slice(0, 6)
}))

const certificateItems = computed(() => {
  return certificateData.value?.data || []
})

const isLoading = computed(() => aboutLoading.value || certificateLoading.value)
</script>

<template>
  <div>
    <header class="bg-secondary">
      <div
        class="flex items-center justify-between gap-8 md:gap-12 flex-col sm:flex-row px-8 pt-12 md:px-12 md:pt-20 max-w-screen-lg mx-auto"
      >
        <template v-if="isLoading">
          <!-- Loading state -->
          <div class="text-center max-w-xs md:max-w-md w-full">
            <Skeleton height="2.5rem" class="mb-4" borderRadius="12px" />
            <Skeleton height="1.25rem" class="mb-0" borderRadius="12px" />
          </div>
          <Skeleton
            height="10rem"
            width="100%"
            class="sm:w-1/2"
            borderRadius="12px"
          />
        </template>
        <template v-else>
          <!-- Loaded state -->
          <div class="text-center text-white max-w-xs md:max-w-md">
            <Heading1 class="mb-4">{{ aboutItems.hero?.title }}</Heading1>
            <Paragraph v-html="aboutItems.hero?.description" class="mb-0" />
          </div>
          <div class="sm:w-1/2 w-full flex justify-center">
            <ImageCard
              buttonLink="/about-us"
              :image="aboutItems.imageCard?.image"
              :imgAlt="aboutItems.imageCard?.title"
            >
              <template #header>
                <span class="text-black">{{
                  aboutItems.imageCard?.title
                }}</span>
              </template>
              <template #paragraph>
                <Paragraph
                  v-html="aboutItems.imageCard?.description"
                  class="dark:text-neutral"
                />
              </template>
              <template #button-text>About us</template>
            </ImageCard>
          </div>
        </template>
      </div>
    </header>
    <div class="header-curve-bg bg-secondary"></div>
    <template v-if="aboutData?.data">
      <Container class="flex flex-col gap-6 pb-0">
        <Heading3 class="text-secondary">Our Actions and Management</Heading3>
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 dark:text-black">
          <template v-if="isLoading">
            <div v-for="i in 6" :key="i">
              <Skeleton height="8rem" class="mb-2" borderRadius="12px" />
            </div>
          </template>
          <template v-else>
            <div
              v-for="(item, index) in aboutItems.actions || []"
              :key="index"
            >
              <ActionCard
                :imgSource="item.image"
                :link="item.urlSection"
                :imgAlt="item.title"
              >
                <template #heading>{{ item.title }}</template>
              </ActionCard>
            </div>
          </template>
        </div>
      </Container>
    </template>
    <template v-if="certificateData?.data">
      <div class="relative bg-gradient-to-b from-primary-30 to-transparent">
        <div class="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <Container class="py-20">
          <div class="text-center mb-12">
            <Heading2 class="text-secondary mb-4">
              Industries and Certification
            </Heading2>
            <Paragraph class="max-w-2xl mx-auto dark:text-black">
              Explore our comprehensive range of industry certifications and
              professional standards that help businesses achieve excellence and
              compliance.
            </Paragraph>
          </div>

          <div
            class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          >
            <div
              v-for="(item, index) in certificateItems"
              :key="index"
              class="transform transition-all duration-300 hover:-translate-y-1"
            >
              <CertificateBox
                v-if="item"
                :link="'/certification/' + item.url"
                :img="{
                  src: item.image,
                  loading: 'lazy',
                  alt: item.header
                }"
              >
                <template #text>{{ item.header }}</template>
              </CertificateBox>
            </div>
          </div>
        </Container>
      </div>
    </template>
    <div class="py-12">
      <div class="bg-secondary">
        <Container class="flex flex-col items-center gap-5">
          <Heading2 class="text-white text-center">Join Us!</Heading2>
          <Paragraph class="!text-white text-center">
            We are looking for individuals who are competitive, profit driven,
            and have the energy to deliver impossible on possible.
          </Paragraph>
          <Button link="/services/news-and-recruitment">
            <template #text>View page</template>
          </Button>
        </Container>
      </div>
    </div>
  </div>
</template>

<style scoped>
.header-curve-bg {
  clip-path: polygon(
    100% 0%,
    0% 0%,
    0% 54%,
    5% 57.51%,
    10% 61.25%,
    15% 64.88%,
    20% 68.03%,
    25% 70.39%,
    30% 71.74%,
    35% 71.93%,
    40% 70.96%,
    45% 68.92%,
    50% 66%,
    55% 62.49%,
    60% 58.75%,
    65% 55.12%,
    70% 51.97%,
    75% 49.61%,
    80% 48.26%,
    85% 48.07%,
    90% 49.04%,
    95% 51.08%,
    100% 54%
  );
  height: 6rem;
  margin-top: -1px;
  position: relative;
  z-index: 1;
}
</style>

