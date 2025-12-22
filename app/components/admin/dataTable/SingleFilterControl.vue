<template>
  <div
    class="absolute mt-2 w-80 bg-white rounded-md shadow-lg z-50 border border-gray-200 p-4"
  >
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Filter Type
        </label>
        <select
          v-model="localFilterType"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option
            v-for="type in availableFilterTypes"
            :key="type.value"
            :value="type.value"
          >
            {{ type.label }}
          </option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Filter Value
        </label>
        <input
          v-if="!isDateColumn"
          v-model="localFilterValue"
          type="text"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter filter value"
        />
        <input
          v-else
          v-model="localFilterDate"
          type="date"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div class="flex justify-end space-x-2">
        <button
          @click="handleClose"
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
        >
          Cancel
        </button>
        <button
          @click="handleApply"
          class="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-70 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Apply
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, watch } from 'vue'

  export interface FilterColumn {
    key: string
    label: string
    type?: 'date' | 'text'
  }

  export interface FilterTypeOption {
    label: string
    value: string
  }

  const props = defineProps<{
    selectedColumn: FilterColumn | null
    modelFilterType: string
    modelFilterValue: string
    modelFilterDate: Date | null
    allFilterTypes: FilterTypeOption[]
    dateOnlyFilterType: FilterTypeOption[]
  }>()

  const emit = defineEmits<{
    'update:modelFilterType': [value: string]
    'update:modelFilterValue': [value: string]
    'update:modelFilterDate': [value: Date | null]
    apply: [
      payload: { type: string; value: string | Date | null; columnKey: string }
    ]
    close: []
  }>()

  const localFilterType = ref(props.modelFilterType)
  const localFilterValue = ref(props.modelFilterValue)
  const localFilterDate = ref(props.modelFilterDate)

  const isDateColumn = computed(() => {
    return props.selectedColumn?.type === 'date'
  })

  const availableFilterTypes = computed(() => {
    return isDateColumn.value ? props.dateOnlyFilterType : props.allFilterTypes
  })

  watch(localFilterType, newValue => {
    emit('update:modelFilterType', newValue)
  })

  watch(localFilterValue, newValue => {
    emit('update:modelFilterValue', newValue)
  })

  watch(localFilterDate, newValue => {
    emit('update:modelFilterDate', newValue)
  })

  watch(
    () => props.modelFilterType,
    newValue => {
      localFilterType.value = newValue
    }
  )

  watch(
    () => props.modelFilterValue,
    newValue => {
      localFilterValue.value = newValue
    }
  )

  watch(
    () => props.modelFilterDate,
    newValue => {
      localFilterDate.value = newValue
    }
  )

  function handleApply() {
    if (!props.selectedColumn) return

    const value = isDateColumn.value
      ? localFilterDate.value
      : localFilterValue.value

    emit('apply', {
      type: localFilterType.value,
      value: value,
      columnKey: props.selectedColumn.key
    })
  }

  function handleClose() {
    emit('close')
  }
</script>

<style scoped>
  /* Component styles */
</style>
