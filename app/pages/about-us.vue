<script setup lang="ts">
import { computed, ref } from 'vue'

import { useAboutService } from '~/composables/useAboutService'

const { getAboutUs } = useAboutService()
const { getUploadImageUrl } = useImageUrl()

const { data, error } = await getAboutUs()

const heroSection = computed(() => data.value?.heroSection || null)
const aboutData = computed(() => data.value?.data || [])
const tabs = computed(() => data.value?.tab || [])

const getItemByIndex = (index: number) =>
  computed(() => aboutData.value[index])

const whoWeAre = getItemByIndex(0)
const qualitySection = getItemByIndex(1)
const environmentalSection = getItemByIndex(2)
const foodSafetySection = getItemByIndex(3)
const socialAccountabilitySection = getItemByIndex(4)
const informationSecuritySection = getItemByIndex(5)

const getDescriptionPart = computed(() => ({
  firstPart: (description: string | undefined): string => {
    if (!description) return ''
    if (import.meta.server) return description
    const parser = new DOMParser()
    const doc = parser.parseFromString(description, 'text/html')
    const paragraphs = Array.from(doc.querySelectorAll('p'))
    return paragraphs[0]?.outerHTML || ''
  },
  remainingPart: (description: string | undefined): string => {
    if (!description) return ''
    if (import.meta.server) return ''
    const parser = new DOMParser()
    const doc = parser.parseFromString(description, 'text/html')
    const paragraphs = Array.from(doc.querySelectorAll('p'))
    return paragraphs
      .slice(1)
      .filter(p => p.textContent?.trim())
      .map(p => p.outerHTML)
      .join('')
  }
}))

const urlSection = computed(() => (item: string) => {
  if (!item) return ''
  return item.toLowerCase().replaceAll(' ', '-')
})

useHead({
  title: 'About Us',
  meta: [
    { name: 'description', content: 'About ACM Cert Indochina' }
  ]
})
</script>

<template>
  <div>
    <Banner :image="heroSection?.image">
      <template #title>{{ heroSection?.title }}</template>
    </Banner>
    <ContentNavigation :tabs="tabs" />
    <!-- Section 1 -->
    <div
      v-if="whoWeAre"
      :id="urlSection(whoWeAre?.urlSection)"
      class="bg-gradient-to-b from-primary-30 content"
    >
      <Container>
        <div class="relative">
          <div class="absolute inset-0 -z-50 overflow-hidden">
            <AppImage
              class="w-full h-full object-cover blur-sm opacity-40"
              :src="whoWeAre?.image"
              :alt="whoWeAre?.title"
            />
          </div>
          <Heading2 class="mb-4 font-bold text-secondary">
            {{ whoWeAre?.title }}
          </Heading2>
          <Paragraph class="dark:text-neutral" v-html="whoWeAre?.description"> </Paragraph>
        </div>
      </Container>
    </div>

    <!-- Section 2 -->
    <div v-if="qualitySection" :id="urlSection(qualitySection?.urlSection)" class="content">
      <Container class="-mb-12 md:-mb-20">
        <Heading2 class="text-secondary font-bold mb-4">Why Us?</Heading2>
      </Container>
      <div class="bg-primary-30 text-black">
        <Container
          :id="qualitySection?.urlSection"
          class="grid grid-cols-1 gap-y-8 sm:gap-x-8 sm:grid-cols-5"
        >
          <div class="col-span-2 webkit-max-h">
            <AppImage
              class="rounded-lg object-cover sm:h-full w-full sm:w-auto"
              :src="qualitySection?.image"
              alt="quality"
            />
          </div>
          <div class="col-span-3 flex flex-col justify-center">
            <Heading3 class="mb-4">{{ qualitySection?.title }}</Heading3>
            <Paragraph class="dark:text-neutral" v-html="qualitySection?.description">
            </Paragraph>
          </div>
        </Container>
      </div>

      <!-- Section 3 -->
      <Container
        v-if="environmentalSection"
        :id="urlSection(environmentalSection?.urlSection)"
        class="content -mb-12 md:-mb-20"
      >
        <Heading3 class="mb-4 text-center text-black">{{
          environmentalSection?.title
        }}</Heading3>
        <Paragraph
          v-html="getDescriptionPart.firstPart(environmentalSection?.description)"
          class="text-center sm:px-12 pb-10 dark:text-neutral"
        >
        </Paragraph>
      </Container>
      <div v-if="environmentalSection" class="bg-primary-30">
        <Container>
          <div
            class="bg-white rounded-lg grid grid-rows-2 grid-cols-1 sm:grid-cols-12 sm:grid-rows-1 overflow-hidden"
          >
            <div class="p-10 h-fit col-span-7">
              <Paragraph
                v-html="getDescriptionPart.remainingPart(environmentalSection?.description)"
                class="dark:text-neutral [&_p>span]:text-white"
              />
            </div>
            <div class="col-span-5">
              <AppImage
                class="object-cover w-full h-full object-left"
                :src="environmentalSection?.image"
                alt="energy environmental"
              />
            </div>
          </div>
        </Container>
      </div>

      <!-- Section 4 -->
      <Container v-if="foodSafetySection" :id="urlSection(foodSafetySection?.urlSection)" class="content">
        <Heading3 class="mb-4 text-black">{{ foodSafetySection?.title }}</Heading3>
        <div
          class="grid gap-y-4 sm:gap-x-8 sm:gap-y-0 grid-cols-1 sm:grid-cols-12"
        >
          <AppImage
            class="w-full h-full object-cover aspect-video rounded-lg col-span-5"
            :src="foodSafetySection?.image"
            alt="food safety"
          />
          <Paragraph
            v-html="foodSafetySection?.description"
            class="dark:text-neutral col-span-7"
          >
          </Paragraph>
        </div>
      </Container>

      <!-- Section 5 -->
      <Container v-if="socialAccountabilitySection" class="-mt-12 md:-my-20 content" id="social-accountability">
        <Heading3 class="mb-4 text-black">{{ socialAccountabilitySection?.title }}</Heading3>

        <div class="grid grid-cols-1 sm:grid-cols-12 gap-8">
          <Paragraph
            v-html="socialAccountabilitySection?.description"
            class="dark:text-neutral sm:col-span-7"
          />
          <PolariodImage
            class="-rotate-6 w-5/6 sm:col-span-5 justify-self-center"
            :src="socialAccountabilitySection?.image"
            alt="social accountability"
          >
          </PolariodImage>
        </div>
      </Container>

      <!-- Section 6 -->
      <Container v-if="informationSecuritySection" class="overflow-hidden" :id="urlSection(informationSecuritySection?.urlSection)">
        <Container
          :isChildContainer="true"
          class="-mt-12 md:-mt-0 -mx-8 md:-mx-12 from-[rgba(255,255,255,0.2)] to-white to-60% bg-cover bg-center bg-no-repeat"
          :style="{
            backgroundImage: `linear-gradient(to top, var(--tw-gradient-stops))${informationSecuritySection?.image ? `, url('${getUploadImageUrl(informationSecuritySection.image)}')` : ''}`
          }"
        >
          <div
            class="grid grid-rows-6 w-100 gap-4 sm:grid-cols-6 sm:grid-rows-1"
          >
            <div class="row-span-4 sm:col-span-4 sm:order-2">
              <Heading3 class="mb-4 text-black"
                >{{ informationSecuritySection?.title }}
              </Heading3>
              <Paragraph v-html="informationSecuritySection?.description" class="dark:text-neutral">
              </Paragraph>
            </div>
            <p class="row-span-2 sm:col-span-2"></p>
          </div>
        </Container>
      </Container>

      <div id="contacts" class="scroll-mt-56">
        <MapContacts>Find us Here</MapContacts>
      </div>
    </div>
  </div>
</template>

<style scoped>
.content {
  scroll-margin-top: 2.5rem;
}

.webkit-max-h {
  @media screen and (min-width: 480px) {
    -webkit-max-logical-height: 15rem;
  }

  @media screen and (min-width: 768px) {
    -webkit-max-logical-height: 24rem;
  }
}
</style>

