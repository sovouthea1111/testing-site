<template>
  <div>
    <div class="flex gap-2">
      <Button class="p-button-secondary border-0" icon="pi pi-filter" label="Filter" @click="toggleFilterMenu" />
    </div>
    <div v-if="showFilterMenu" class="absolute mt-2 w-48 bg-white rounded-md shadow-lg z-50 border border-gray-200">
      <div class="py-1">
        <div v-for="col in filterColumns" :key="col.key" class="px-4 py-2 cursor-pointer" :class="{
          'hover:bg-gray-100': !isColumnFiltered(col.key),
          'bg-gray-50 text-gray-400 cursor-not-allowed': isColumnFiltered(col.key)
        }" @click="!isColumnFiltered(col.key) && selectFilterColumnUI(col.key)">
          <span class="text-sm">{{ col.label }}</span>
        </div>
      </div>
    </div>

    <!-- New SingleFilterControl component -->
    <SingleFilterControl v-if="filterDropdownOpen && selectedFilterColumn" :selected-column="selectedFilterColumn"
      v-model:modelFilterType="currentFilterType" v-model:modelFilterValue="currentFilterValue"
      v-model:modelFilterDate="currentFilterDate" :all-filter-types="allFilterTypes"
      :date-only-filter-type="dateOnlyFilterType" @apply="handleFilterControlApply" @close="closeFilterControl" />

    <div v-if="appliedFilters.length > 0" class="mt-4 flex flex-wrap items-center gap-2">
      <span v-for="(filter, index) in appliedFilters" :key="index"
        class="inline-flex items-center bg-blue-100 text-blue-800 rounded px-2 py-1 text-sm cursor-pointer"
        @click="editFilter(index)">
        {{ filter.label }} {{ getAppliedFilterTypeDisplay(filter.type) }} {{ filter.value }}
        <span class="ml-1 cursor-pointer" @click.stop="removeAppliedFilter(index)">&times;</span>
      </span>
      <Button v-if="appliedFilters.length > 0" icon="pi pi-times" class="p-button-sm p-button-danger p-button-outlined"
        label="Clear All" @click="clearAllFilters" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, watch, computed } from 'vue'
import Button from 'primevue/button'
import SingleFilterControl from '~/components/admin/dataTable/SingleFilterControl.vue'
import { useRoute } from 'vue-router'

export interface FilterColumn {
  key: string;
  label: string;
  type?: 'date' | 'text';
}

export interface AppliedFilter {
  label: string;
  type: string; // Backend operator: '*', '=', '^', '$'
  value: string;
  column: string; // Column key
}

export interface FilterTypeOption {
  label: string
  value: string
}

const props = defineProps<{
  filterColumns: FilterColumn[]
}>()

const emit = defineEmits(['apply', 'remove'])
const route = useRoute()

const allFilterTypes: FilterTypeOption[] = [
  { label: 'Contains', value: 'contains' },
  { label: 'Equals', value: 'equals' },
  { label: 'Starts With', value: 'starts_with' },
  { label: 'Ends With', value: 'ends_with' },
]

const dateOnlyFilterType: FilterTypeOption[] = [{ label: 'Contains', value: 'contains' }]

const showFilterMenu = ref(false)
const selectedFilterColumn = ref<FilterColumn | null>(null)
const filterDropdownOpen = ref(false)
const currentFilterType = ref('contains')
const currentFilterValue = ref('')
const currentFilterDate = ref<Date | null>(null)
const appliedFilters = ref<AppliedFilter[]>([])
const editingFilterIndex = ref<number | null>(null)

const isDateColumn = (column: FilterColumn | null) => {
  return column?.type === 'date'
}

watch(selectedFilterColumn, (newColumn) => {
  if (newColumn && isDateColumn(newColumn)) {
    if (currentFilterType.value !== 'contains') {
      currentFilterType.value = 'contains'
    }
  } else if (newColumn) {
  }
  if (editingFilterIndex.value === null) {
    currentFilterValue.value = ''
    currentFilterDate.value = null
    if (!isDateColumn(newColumn)) {
    }
  }
})

function initializeFiltersFromUrl() {
  appliedFilters.value = []
  props.filterColumns.forEach(col => {
    const filterVal = route.query[`filter[${col.key}]`]
    const filterTyp = route.query[`filter_type[${col.key}]`]
    if (filterVal && filterTyp) {
      appliedFilters.value.push({
        label: col.label,
        type: String(filterTyp),
        value: String(filterVal),
        column: col.key,
      })
    }
  })
}

watch(() => route.query, () => {
  initializeFiltersFromUrl()
}, { immediate: true, deep: true })

onMounted(() => {
  initializeFiltersFromUrl()
})

function toggleFilterMenu() {
  showFilterMenu.value = !showFilterMenu.value
  if (filterDropdownOpen.value) {
    filterDropdownOpen.value = false
    selectedFilterColumn.value = null
    editingFilterIndex.value = null
    currentFilterType.value = 'contains'
    currentFilterValue.value = ''
    currentFilterDate.value = null
  }
}

async function selectFilterColumnUI(columnKey: string) {
  const column = props.filterColumns.find(col => col.key === columnKey)
  if (column) {
    selectedFilterColumn.value = column
    editingFilterIndex.value = null
    currentFilterType.value = isDateColumn(column) ? 'contains' : 'contains'
    currentFilterValue.value = ''
    currentFilterDate.value = null
    showFilterMenu.value = false
    filterDropdownOpen.value = true
  }
}

function handleFilterControlApply(payload: { type: string, value: string | Date | null, columnKey: string }) {
  const column = props.filterColumns.find(col => col.key === payload.columnKey)
  if (!column) return

  const newFilter: AppliedFilter = {
    label: column.label,
    type: payload.type,
    value: payload.value instanceof Date ? (payload.value.toISOString().split('T')[0] ?? '') : String(payload.value ?? ''),
    column: payload.columnKey,
  }

  let backendOperator = ''
  switch (payload.type) {
    case 'contains': backendOperator = '*'
      break
    case 'equals': backendOperator = '='
      break
    case 'starts_with': backendOperator = '^'
      break
    case 'ends_with': backendOperator = '$'
      break
    default: backendOperator = '*'
  }
  newFilter.type = backendOperator

  if (editingFilterIndex.value !== null) {
    appliedFilters.value[editingFilterIndex.value] = newFilter
  } else {
    const existingFilterIndex = appliedFilters.value.findIndex(f => f.column === payload.columnKey)
    if (existingFilterIndex !== -1) {
      appliedFilters.value[existingFilterIndex] = newFilter
    } else {
      appliedFilters.value.push(newFilter)
    }
  }
  applyAllFilters()
  closeFilterControl()
}

function closeFilterControl() {
  filterDropdownOpen.value = false
  editingFilterIndex.value = null
  currentFilterType.value = 'contains'
  currentFilterValue.value = ''
  currentFilterDate.value = null
}

function editFilter(index: number) {
  const filterToEdit = appliedFilters.value[index]
  if (!filterToEdit) return
  const column = props.filterColumns.find(col => col.key === filterToEdit.column)
  if (column) {
    selectedFilterColumn.value = column
    switch (filterToEdit.type) {
      case '*': currentFilterType.value = 'contains'
        break
      case '=': currentFilterType.value = 'equals'
        break
      case '^': currentFilterType.value = 'starts_with'
        break
      case '$': currentFilterType.value = 'ends_with'
        break
      default: currentFilterType.value = 'contains'
    }

    if (isDateColumn(column)) {
      currentFilterDate.value = filterToEdit.value ? new Date(filterToEdit.value) : null
      currentFilterValue.value = ''
    } else {
      currentFilterValue.value = filterToEdit.value
      currentFilterDate.value = null
    }
    editingFilterIndex.value = index
    filterDropdownOpen.value = true
    showFilterMenu.value = false
  }
}

function removeAppliedFilter(index: number) {
  appliedFilters.value.splice(index, 1)
  if (appliedFilters.value.length === 0) {
    emit('remove')
  } else {
    applyAllFilters()
  }
}

function applyAllFilters() {
  const filtersToEmit = appliedFilters.value.reduce((acc, filter) => {
    acc[`filter[${filter.column}]`] = filter.value
    acc[`filter_type[${filter.column}]`] = filter.type
    return acc
  }, {} as Record<string, string>)
  emit('apply', filtersToEmit)
}

function clearAllFilters() {
  appliedFilters.value = []
  closeFilterControl()
  emit('remove')
}

function isColumnFiltered(columnKey: string): boolean {
  return appliedFilters.value.some(filter => filter.column === columnKey)
}

function getFilterTypeDisplayLabel(typeValue: string): string {
  const foundType = allFilterTypes.find(t => t.value === typeValue) || dateOnlyFilterType.find(t => t.value === typeValue)
  return foundType ? foundType.label : typeValue
}

function getAppliedFilterTypeDisplay(operator: string): string {
  switch (operator) {
    case '*': return 'contains'
    case '=': return 'equals'
    case '^': return 'starts with'
    case '$': return 'ends with'
    default: return operator
  }
}
</script>

<style scoped>
/* Add any necessary styles */
:deep(.p-calendar) {
  width: 100%;
}

:deep(.p-dropdown) {
  width: 100%;
}
</style>
