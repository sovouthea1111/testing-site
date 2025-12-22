<script setup lang="ts">
import Banner from '~/components/Banner.vue'
import InputForm from '~/components/InputForm.vue'
import Button from '~/components/Button.vue'
import VerificationMessage from '~/components/VerificationMessage.vue'
import SelectCountry from '~/components/SelectCountry.vue'
import { ref, computed } from 'vue'
import { useVerificationService } from '~/composables/useVerificationService'
import { useImageUrl } from '~/composables/useImageUrl'

useHead({
  title: 'Document Verification',
  meta: [
    { name: 'description', content: 'Verify your ACM certificates.' }
  ]
})

const { verifyCertificate } = useVerificationService()

const showDetail = ref(false)
const isLoading = ref(false)
const data = ref()
// Mocking check for now as reCAPTCHA needs separate setup
const isCheck = ref(true)

interface Certificate {
  certificateNumber: string
  country: any
}

const formErrorCertificate = ref({
  country: '',
  certificateNumber: ''
})
const fromCertificate = ref<Certificate>({
  certificateNumber: '',
  country: ''
})

const updateSelectedCities = (value: any) => {
  fromCertificate.value.country = value
}

const handleVerify = async () => {
  formErrorCertificate.value = { country: '', certificateNumber: '' }
  isLoading.value = true

  if (!isCheck.value){
    isLoading.value = false
    return
  }

  try {
    const { data: response, error } = await verifyCertificate(fromCertificate.value)

    if (error.value) {
      const errors = error.value.data?.errors
      if (errors) {
        if (errors.certificateNumber) {
          formErrorCertificate.value.certificateNumber = errors.certificateNumber[0]
        }
        if (errors.country) {
          formErrorCertificate.value.country = errors.country[0]
        }
      }
      return
    }

    if (response.value) {
      showDetail.value = true
      data.value = response.value
      fromCertificate.value.certificateNumber = ''
      updateSelectedCities('')
    }
  } catch (error) {
    console.error('Verification error:', error)
  } finally {
    isLoading.value = false
  }
}

const close = () => {
  showDetail.value = false
}
</script>

<template>
  <div>
    <VerificationMessage
      @close-popup="close"
      :popup-data="data || {}"
      :is-popup="showDetail"
      css-wrapper="w-[45rem]"
    />
    <div>
      <Banner
        :isFull="true"
        class="bg-document from-secondary-80 to-secondary-20 to-90%"
        image="document-banner.jpg"
      >
        <template #title>Certificate Verification</template>
        <template #body>
          <div class="max-w-xl md:max-w-2xl">
            <form @submit.prevent="handleVerify">
              <div class="mb-5">
                <SelectCountry
                  v-model:selectedCities="fromCertificate.country"
                  :error="formErrorCertificate.country"
                  @update:selectedCities="updateSelectedCities"
                />
              </div>
              <div
                class="flex justify-center items-center w-full transition-rounded-lg rounded-lg relative"
              >
                <InputForm
                  class="grow"
                  name="certNumber"
                  type="text"
                  placeholder="Certificate Number:"
                  :error="formErrorCertificate.certificateNumber"
                  v-model="fromCertificate.certificateNumber"
                  :disabled="isLoading"
                />
                <button
                  type="submit"
                  class="absolute right-0 max-sm:right-[2px] top-auto bg-primary rounded-lg hover:brightness-110 transition-all px-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  :disabled="isLoading || !isCheck"
                >
                  <div
                    v-if="isLoading"
                    class="flex items-center justify-center p-2"
                  >
                    <svg
                      class="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        class="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        stroke-width="4"
                      ></circle>
                      <path
                        class="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                  </div>
                  <Button v-else class="max-sm:p-1.5 pointer-events-none" />
                </button>
              </div>
              <!-- Recaptcha placeholder -->
              <!-- <RecaptchaVue ref="recaptchaRef" v-if="!isLocalEnvironment" @verified="verify" /> -->
            </form>
          </div>
        </template>
      </Banner>
    </div>
  </div>
</template>

<style scoped>
/* Custom styles for document verification page if needed */
</style>

