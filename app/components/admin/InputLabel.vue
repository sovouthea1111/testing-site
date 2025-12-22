<script setup lang="ts">
import { InputText } from 'primevue'

const props = defineProps({
  modelValue: {
    type: [String, null],
    default: ''
  },
  label: {
    type: String,
    default: 'Label'
  },
  name: {
    type: String,
    default: 'name'
  },
  error: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: 'Place Holder'
  },
  type: {
    type: String,
    default: 'text'
  },
  required: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  autocomplete: {
    type: String,
    default: 'off'
  }
})

const emit = defineEmits(['update:modelValue'])

</script>

<template>
  <div class="w-full flex flex-col gap-0.5 dark:text-white border-0">
    <label :for="props.name" class="mb-0.5 font-medium">
      {{ props.label }}
      <span v-if="props.required" class="text-red-500">*</span>
    </label>
    <InputText 
      :id="props.name" 
      :type="props.type" 
      :placeholder="props.placeholder" 
      :modelValue="props.modelValue"
      :disabled="props.disabled"
      :autocomplete="props.autocomplete"
      @update:modelValue="$emit('update:modelValue', $event)" 
    />
    <span v-if="props.error" class="text-red-600 text-sm">{{ props.error }}</span>
  </div>
</template>

<style scoped></style>
