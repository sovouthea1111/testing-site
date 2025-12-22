<script setup lang="ts">
import { Select, MultiSelect } from 'primevue'
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Number, Object, Array, null],
    default: null
  },
  options: {
    type: Array,
    default: () => []
  },
  label: {
    type: String,
    default: 'Label'
  },
  name: {
    type: String,
    default: 'name'
  },
  placeholder: {
    type: String,
    default: 'Select'
  },
  error: {
    type: String,
    default: ''
  },
  normalSelect: {
    type: Boolean,
    default: true
  },
  detailSelect: {
    type: Boolean,
    default: false
  },
  selectCountry: {
    type: Boolean,
    default: false
  },
  disable: {
    type: Boolean,
    default: false
  },
  multipleSelect: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits<{ (e: 'update:modelValue', value: any): void }>()
const selectedOptions = ref<any>(props.modelValue)

watch(
  () => props.modelValue,
  (newVal: any) => {
    selectedOptions.value = newVal
  }
)

watch(selectedOptions, (newVal: any) => {
  emit('update:modelValue', newVal)
})

function truncateText(text: string, maxLength: number) {
  return text.length > maxLength ? text.slice(0, maxLength) + '...' : text
}
</script>

<template>
  <div class="card flex flex-col gap-0.5 justify-center">
    <label :for="props.name" class="mb-0.5 font-medium">{{
      props.label
      }}</label>
    <MultiSelect v-if="props.multipleSelect" :disabled="props.disable" v-model="selectedOptions" filter
      :options="options" optionLabel="label" :name="props.name" :id="props.name" :placeholder="props.placeholder"
      checkmark :highlightOnSelect="false" class="w-full" />
    <Select :disabled="props.disable" v-if="normalSelect" v-model="selectedOptions" filter :options="options"
      optionLabel="label" :name="props.name" :id="props.name" :placeholder="props.placeholder" checkmark
      :highlightOnSelect="false" class="w-full" />
    <Select v-if="props.selectCountry" v-model="selectedOptions" filter :options="options" optionLabel="label"
      :name="props.name" :id="props.name" :placeholder="props.placeholder" checkmark :highlightOnSelect="false"
      class="w-full">
      <template #option="slotProps">
        <div class="flex items-center space-x-2">
          <img :alt="slotProps.option.label" :src="slotProps.option.flag.png" class="w-8 h-5 shadow-sm" />
          <div>{{ slotProps.option.label }}</div>
        </div>
      </template>
    </Select>
    <Select v-if="detailSelect" v-model="selectedOptions" filter :options="options" optionLabel="label"
      :name="props.name" :id="props.name" autocomplete="off" :placeholder="props.placeholder" checkmark
      :highlightOnSelect="false" class="w-full" :pt="{
        root: {
          class:
            'w-full hover:ring-blue-500 rounded-md transition-colors duration-200 focus-within:outline-0 focus-within:ring-blue-500 focus-within:border-blue-500'
        }
      }">
      <template #option="slotProps">
        <div class="flex flex-col gap-1">
          <span> {{ truncateText(slotProps.option.label, 90) }}</span>
          <span> {{ truncateText(slotProps.option.scope, 90) }}</span>
          <span> {{ truncateText(slotProps.option.schemes, 90) }}</span>
        </div>
      </template>
    </Select>
    <span v-if="props.error" class="text-red-600 text-sm">{{
      props.error
      }}</span>
  </div>
</template>

<style scoped></style>
