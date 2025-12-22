<script setup lang="ts">
import { DatePicker, Button } from 'primevue'
import { computed, ref } from 'vue'

interface Props {
  label?: string
  modelValue?: Date | null
  error?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: Date | null): void
}>()
const datePickerRef = ref()

const localModel = computed({
  get: () => props.modelValue ?? null,
  set: (newValue: Date | null) => {
    emit('update:modelValue', newValue)
  }
})

const handleDone = () => {
  if (datePickerRef.value) {
    datePickerRef.value.overlayVisible = false
  }
}
const cancel = () => {
  localModel.value = null
  if (datePickerRef.value) {
    datePickerRef.value.overlayVisible = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-0.5">
    <label :for="props.label" class="mb-0.5 font-medium">
      {{ props.label || 'Date' }}
    </label>
    <DatePicker ref="datePickerRef" v-model="localModel" :class="{ 'p-invalid': props.error }" iconDisplay="input"
      dateFormat="dd M yy" placeholder="Select Date" showIcon fluid :inputId="props.label" hourFormat="24" showTime
      showSeconds>
      <template #footer>
        <div class="flex justify-end p-2 gap-2">
          <Button label="Cancel" @click="cancel" class="p-button-sm" />
          <Button label="Done" @click="handleDone" class="p-button-sm" />
        </div>
      </template>
    </DatePicker>
    <span v-if="props.error" class="text-red-600 text-sm">
      {{ props.error }}
    </span>
  </div>
</template>
