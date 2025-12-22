<script setup lang="ts">
import { computed } from 'vue'
import Dialog from 'primevue/dialog'
import Paragraph from '~/components/typography/Paragraph.vue'
import { Icon } from '@iconify/vue'

interface PopupData {
  data?: {
    message?: string
    [key: number]: {
      company_name: string
      certificate_number: string
      country_name: string
      scope: string
      scheme: string
      address: string
      address_two?: string
      address_three?: string
      expiry_date: string
      registration_date: string
    }
  }
}

const props = defineProps<{
  isPopup: boolean
  popupData: PopupData
  cssWrapper?: string
}>()

const emit = defineEmits(['closePopup'])

const closeModal = () => {
  emit('closePopup')
}

// Handle the update:visible event from PrimeVue Dialog
const handleVisibilityChange = (isVisible: boolean) => {
  if (!isVisible) {
    closeModal()
  }
}

const dataValue = computed(() => props.popupData.data)
const isWarning = computed(() => !!dataValue.value?.message)
const certificateData = computed(() => {
  if (!dataValue.value || isWarning.value) return null
  // Assuming the first item in the object (key 0) is the certificate data, or iterating if needed.
  // The original code accessed dataValue.value[0], which implies the data object has numeric keys starting at 0.
  return dataValue.value[0]
})
</script>

<template>
  <Dialog
    :visible="props.isPopup"
    @update:visible="handleVisibilityChange"
    modal
    :closable="true"
    :draggable="false"
    :dismissableMask="isWarning"
    :blockScroll="!isWarning"
    :header="isWarning ? 'Warning' : 'Certificate Verification'"
    :pt="{
      root: {
        class:
          'w-11/12 md:w-3/4 lg:w-1/2 max-w-3xl rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 bg-white'
      },
      mask: {
        class: 'bg-black/60 backdrop-blur-sm'
      },
      header: {
        class: [
          'p-4 md:p-5 rounded-t-lg flex items-center justify-between',
          isWarning
            ? 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'
        ]
      },
      headerTitle: { class: 'text-lg font-semibold' },
      headerIcons: { class: 'flex items-center' },
      closeButtonIcon: { class: 'w-5 h-5' },
      content: { class: 'p-4 md:p-6' },
      footer: {
        class:
          'px-4 py-3 md:px-6 md:py-4 bg-gray-50 dark:bg-gray-800 rounded-b-lg text-right'
      }
    }"
  >
    <template #header>
      <div class="flex items-center gap-3">
        <Icon
          v-if="isWarning"
          icon="ic:round-warning"
          class="w-6 h-6 text-red-600 dark:text-red-400"
        />
        <span class="text-lg font-semibold">{{
          isWarning ? 'Warning' : 'Certificate Verification'
        }}</span>
      </div>
    </template>

    <!-- Main Content Area -->
    <template v-if="dataValue">
      <!-- Warning Content -->
      <div v-if="isWarning" class="flex items-start gap-4 mt-4">
        <Paragraph class="text-gray-700 dark:text-gray-300">{{
          dataValue.message
        }}</Paragraph>
      </div>

      <!-- Certificate Details Content -->
      <div v-else-if="certificateData" class="space-y-6">
        <dl
          class="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-3 text-sm pt-6"
        >
          <div
            class="sm:col-span-1 font-medium text-gray-500 dark:text-gray-400"
          >
            Certificate Number:
          </div>
          <div class="sm:col-span-2 text-gray-800 dark:text-gray-100">
            {{ certificateData.certificate_number }}
          </div>

          <div
            class="sm:col-span-1 font-medium text-gray-500 dark:text-gray-400"
          >
            Company Name:
          </div>
          <div class="sm:col-span-2 text-gray-800 dark:text-gray-100">
            {{ certificateData.company_name }}
          </div>

          <div
            class="sm:col-span-1 font-medium text-gray-500 dark:text-gray-400"
          >
            Country:
          </div>
          <div class="sm:col-span-2 text-gray-800 dark:text-gray-100">
            {{ certificateData.country_name }}
          </div>

          <div
            class="sm:col-span-1 font-medium text-gray-500 dark:text-gray-400"
          >
            Scope:
          </div>
          <div class="sm:col-span-2 text-gray-800 dark:text-gray-100">
            {{ certificateData.scope }}
          </div>

          <div
            class="sm:col-span-1 font-medium text-gray-500 dark:text-gray-400"
          >
            Scheme:
          </div>
          <div class="sm:col-span-2 text-gray-800 dark:text-gray-100">
            {{ certificateData.scheme }}
          </div>

          <div
            class="sm:col-span-1 font-medium text-gray-500 dark:text-gray-400"
          >
            Address:
          </div>
          <div class="sm:col-span-2 text-gray-800 dark:text-gray-100">
            {{ certificateData.address }}
          </div>

          <template v-if="certificateData.address_two">
            <div
              class="sm:col-span-1 font-medium text-gray-500 dark:text-gray-400"
            >
              Address 2:
            </div>
            <div class="sm:col-span-2 text-gray-800 dark:text-gray-100">
              {{ certificateData.address_two }}
            </div>
          </template>

          <template v-if="certificateData.address_three">
            <div
              class="sm:col-span-1 font-medium text-gray-500 dark:text-gray-400"
            >
              Address 3:
            </div>
            <div class="sm:col-span-2 text-gray-800 dark:text-gray-100">
              {{ certificateData.address_three }}
            </div>
          </template>

          <template v-if="certificateData.expiry_date !== 'N/A'">
            <div
              class="sm:col-span-1 font-medium text-gray-500 dark:text-gray-400"
            >
              Expiry Date:
            </div>
            <div class="sm:col-span-2 text-gray-800 dark:text-gray-100">
              {{ certificateData.expiry_date }}
            </div>
          </template>

          <template v-if="certificateData.registration_date !== 'N/A'">
            <div
              class="sm:col-span-1 font-medium text-gray-500 dark:text-gray-400"
            >
              Registration Date:
            </div>
            <div class="sm:col-span-2 text-gray-800 dark:text-gray-100">
              {{ certificateData.registration_date }}
            </div>
          </template>
        </dl>
      </div>
    </template>

    <template #footer>
      <button
        @click="closeModal"
        type="button"
        class="inline-flex justify-center rounded-md border border-transparent bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:bg-primary-dark dark:hover:bg-primary dark:focus:ring-offset-gray-800 mt-3"
      >
        Close
      </button>
    </template>
  </Dialog>
</template>

