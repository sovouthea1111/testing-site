<script setup lang="ts">
import { Button, Dialog } from 'primevue'
import Paragraph from '~/components/typography/Paragraph.vue'
import { Icon } from '@iconify/vue'
import type { PropType } from 'vue'

const emits = defineEmits([
  'keep',
  'delete',
  'closePopup',
  'logout',
  'confirmDelete'
])

const props = defineProps({
  isPopup: {
    type: Boolean,
    default: false
  },
  popupData: {
    type: [Object, Array] as PropType<Record<string, any> | any[]>,
    default: () => ({})
  },
  header: {
    type: String,
    default: ''
  },
  title: {
    type: [String, Array],
    default: ''
  },
  popupDelete: {
    type: Boolean,
    default: false
  },
  popupLogout: {
    type: Boolean,
    default: false
  },
  warning: {
    type: Boolean,
    default: false
  },
  warningMessage: {
    type: String,
    default: ''
  },
  warningData: {
    type: Object,
    default: () => ({})
  },
  cssWrapper: {
    type: String,
    default: '20rem'
  },
  isLoading: {
    type: Boolean,
    default: false
  }
})

// Emit events
const keepIt = () => {
  emits('keep', props.popupData)
}

const closePopup = () => {
  emits('closePopup')
}

const deletedIt = () => {
  emits('delete', props.popupData)
}

const logout = () => {
  emits('logout', props.popupData)
}

const confirmDelete = () => {
  emits('confirmDelete', props.popupData)
}
</script>

<template>
  <template v-if="props.popupDelete">
    <Dialog :visible="props.isPopup" modal :style="{ width: '20rem' }" :block-scroll="true" :pt="{ root: { class: 'rounded-2xl overflow-hidden overscroll-contain' }, content: { class: 'rounded-2xl max-h-[80vh] overflow-y-auto overscroll-contain' }, header: { class: 'rounded-t-2xl' } }"
      :breakpoints="{ '1199px': '75vw', '575px': '90vw' }" :closable="false">
      <template #container>
        <div class="flex flex-col py-6 gap-6 items-center">
          <div class="p-2 bg-red-700 bg-opacity-10 rounded-full">
            <Icon icon="ic:round-warning" class="text-red-600" width="24" height="24" />
          </div>
          <div class="flex flex-col gap-1 text-center">
            <Paragraph>Delete</Paragraph>
            <span>
              You're going to delete the
              <span class="text-primary">{{ props.title }}</span>
            </span>
            <span> {{ props.header }}. Are you sure? </span>
          </div>
          <div class="flex justify-center items-center gap-4">
            <Button label="No, Keep It" severity="secondary" rounded @click.prevent="keepIt" class="w-fit" />
            <Button :label="props.isLoading ? 'Deleting…' : 'Yes, Delete!'"
              :icon="props.isLoading ? 'pi pi-spinner pi-spin' : undefined" severity="danger" iconPos="left"
              class="w-fit" rounded :disabled="props.isLoading" @click.prevent="deletedIt" />
          </div>
        </div>
      </template>
    </Dialog>
  </template>

  <!-- Logout Popup -->
  <template v-else-if="props.popupLogout">
    <Dialog :visible="props.isPopup" modal :style="{ width: '20rem' }" :block-scroll="true" :pt="{ root: { class: 'rounded-2xl overflow-hidden overscroll-contain' }, content: { class: 'rounded-2xl max-h-[80vh] overflow-y-auto overscroll-contain' }, header: { class: 'rounded-t-2xl' } }"
      :breakpoints="{ '1199px': '75vw', '575px': '90vw' }" :closable="false">
      <template #container>
        <div class="flex flex-col py-6 gap-6 items-center">
          <div class="p-2 bg-red-700 bg-opacity-10 rounded-full">
            <Icon icon="ic:round-warning" class="text-red-600" width="24" height="24" />
          </div>
          <div class="flex flex-col gap-1 items-center">
            <Paragraph>Logout</Paragraph>
            <span> Do you want to logout now? </span>
            <span> Are you sure? </span>
          </div>
          <div class="flex justify-center items-center gap-4">
            <Button label="No, Keep It" severity="secondary" rounded @click.prevent="keepIt" class="w-fit"
              :disabled="props.isLoading" />
            <Button :label="props.isLoading ? 'Logging out…' : 'Yes, Logout!'"
              :icon="props.isLoading ? 'pi pi-spinner pi-spin' : undefined" severity="danger" iconPos="left"
              class="w-fit" rounded :disabled="props.isLoading" @click.prevent="logout" />
          </div>
        </div>
      </template>
    </Dialog>
  </template>

  <template v-else-if="props.warning">
    <Dialog :visible="props.isPopup" modal :style="{ width: '20rem' }" :block-scroll="true" :pt="{ root: { class: 'rounded-2xl overflow-hidden overscroll-contain' }, content: { class: 'rounded-2xl max-h-[80vh] overflow-y-auto overscroll-contain' }, header: { class: 'rounded-t-2xl' } }"
      :breakpoints="{ '1199px': '75vw', '575px': '90vw' }" :closable="false">
      <template #container>
        <div class="flex flex-col py-6 gap-6 items-center">
          <div class="p-2 bg-red-700 bg-opacity-10 rounded-full">
            <Icon icon="ic:round-warning" class="text-red-600" width="24" height="24" />
          </div>
          <div class="flex flex-col gap-1 items-center">
            <Paragraph>
              <span class="text-yellow-300">Warning</span>: Cannot Delete this
              Company!
            </Paragraph>
            <span>{{ props.warningData.companyName }}</span>
            <span>has {{ props.warningData.certificateCount }} active certificate{{
              props.warningData.certificateCount !== 1 ? 's' : ''
              }}.</span>
            <span>Are you sure you want to delete it?</span>
          </div>
          <div class="flex justify-center items-center gap-4">
            <Button label="No, Keep It" severity="secondary" rounded @click.prevent="keepIt" class="w-fit" />
            <Button label="Yes, Delete!" severity="danger" class="w-fit" rounded @click.prevent="confirmDelete" />
          </div>
        </div>
      </template>
    </Dialog>
  </template>
  <template v-else>
    <Dialog :visible="props.isPopup" modal :header="props.header" :class="['rounded-2xl', props.cssWrapper]" :block-scroll="true" :pt="{ root: { class: 'rounded-2xl overflow-hidden overscroll-contain' }, content: { class: 'rounded-2xl max-h-[80vh] overflow-y-auto overscroll-contain' }, header: { class: 'rounded-t-2xl' } }"
      :breakpoints="{ '1199px': '75vw', '575px': '90vw' }">
      <template #container>
        <div class="flex flex-col px-8 pb-8 gap-6 rounded-2xl max-h-[80vh] overflow-y-auto">
          <div class="flex flex-col gap-6">
            <div class="flex flex-row justify-between items-center sticky top-0 bg-white z-10 py-4 ">
              <Paragraph>
                {{ props.header }}
              </Paragraph>
              <Icon class="cursor-pointer hover:opacity-40" @click="closePopup" icon="mdi:close" width="24"
                height="24" />
            </div>
            <slot :data="props.popupData" />
          </div>
        </div>
      </template>
    </Dialog>
  </template>
</template>

<style scoped></style>
