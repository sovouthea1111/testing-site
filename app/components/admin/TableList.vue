<script setup lang="ts">
import { computed, ref, watch, type PropType } from 'vue'
import { Button, Column, DataTable, InputText, Tag, Toast } from 'primevue'
import { useToast } from 'primevue/usetoast'
import Popup from '~/components/admin/Popup.vue'
import { useRouter } from 'vue-router'
import Heading4 from '~/components/typography/Heading4.vue'
import Heading3 from '~/components/typography/Heading3.vue'
import Pagination from '~/components/admin/Pagination.vue'
import Thumbnail from '~/components/admin/Thumbnail.vue'
import CreateButton from '~/components/admin/CreateButton.vue'
import ActionButton from '~/components/admin/ActionButton.vue'
import { baseURL } from '~/composables/useApiService'


interface Column {
  header: string
  field: string
  template: boolean
  copyable?: boolean
  type?: string
}

const isLoading = ref(false)
const props = defineProps({
  listName: {
    type: String,
    default: 'List'
  },
  header: {
    type: String,
    default: 'Header'
  },
  editUrl: {
    type: String,
    default: '#'
  },
  createUrl: {
    type: String,
    default: ''
  },
  deleteUrl: {
    type: String,
    default: '#'
  },
  listUrl: {
    type: String,
    default: '#'
  },
  showUrl: {
    type: String,
    default: ''
  },
  btnShow: {
    type: Boolean,
    default: false
  },
  data: {
    type: Object,
    default: () => ({})
  },
  columns: {
    type: Array as PropType<Column[]>,
    default: () => []
  },
  popupWarning: {
    type: Boolean,
    default: false
  },
  visibleColumns: {
    type: Object as PropType<Record<string, boolean>>,
    default: () => ({})
  },
  hasAction: {
    type: Boolean,
    default: false
  },

  hasVisibility: {
    type: Boolean,
    default: false
  },
  selectionMode: {
    type: Boolean,
    default: false
  },
  hasMultipleDelete: {
    type: Boolean,
    default: false
  },
  isTruncated: {
    type: Boolean,
    default: false
  },
  isCreatePopup: {
    type: Boolean,
    default: false
  },
  isEditPopup: {
    type: Boolean,
    default: false
  },
  reloadDataProp: {
    type: String,
    default: 'data'
  },
  loading: {
    type: Boolean,
    default: false
  }
})
const selectedRows = ref<any[]>([])
const popupData = ref()
const popupView = ref(false)
const popupDestroy = ref(false)
const deleteByCheck = ref(false)
const popupWarning = ref(false)
const toast = useToast()
const router = useRouter()
type TagSeverity = 'success' | 'info' | 'warning' | 'danger' | undefined

const showToast = (message: string) => {
  toast.add({
    severity: 'success',
    summary: 'Copied',
    detail: message,
    life: 3000
  })
}

const getStatusSeverity = (status: string): TagSeverity => {
  switch (status) {
    case 'true':
      return 'success'
    case 'false':
      return 'danger'
    default:
      return undefined
  }
}

const show = (data: any) => {
  emit('show-click', data); // Emit event for parent to handle
  // Or handle internal popup if preferred, but emitting allows more flexibility
  // popupData.value = data // If using internal popup
  // popupView.value = true // If using internal popup
}
const disablePopup = () => {
  popupView.value = false
}
const edit = (data: any) => {
  if (props.isEditPopup) {
    emit('edit-click', data)
  } else {
    router.push({ path: props.editUrl, query: { id: data.id } })
  }
}

const deleted = (data: any) => {
  popupWarning.value = false
  popupDestroy.value = true
  popupData.value = data
}
const keepData = () => {
  popupWarning.value = false
  popupDestroy.value = false
  deleteByCheck.value = false
}
const deleteRow = async (data: any) => {
  isLoading.value = true
  try {
    emit('delete-click', data)
    popupDestroy.value = false
    deleteByCheck.value = false
  } finally {
    isLoading.value = false
  }
}

const dataObject = computed(() => {
  return props.data?.data || []
})
const currentPage = computed(() => {
  return props.data?.current_page || 0
})
const lastPage = computed(() => {
  return props.data?.last_page || 0
})
const totalPage = computed(() => {
  return props.data?.total || 0
})

const perPage = computed(() => {
  return props.data?.per_page || 10
})

const showVisibleButton = computed(() => {
  return (props.visibleColumns && props.hasVisibility) || false
})

const stripHtml = (text: string) => {
  if (!text) return ''
  return text
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n')
    .replace(/<(br|hr)\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/\n\s*\n/g, '\n')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .trim()
}

const cutString = (text: string) => {
  if (!text) return ''
  let processedText = stripHtml(text).replace(/\n/g, ' ').replace(/\s+/g, ' ').trim()

  return processedText.length > 150
    ? `${processedText.substring(0, 150)}...`
    : processedText
}

const copiedItem = ref<string | number | null>(null)
const copyToClipboard = async (text: string, itemId: string | number) => {
  try {
    await navigator.clipboard.writeText(text)
    showToast('Certificate number copied to clipboard')
  } catch (err) {
    console.error('Failed to copy text: ', err)
  }
}
const formatDate = (date: string) => {
  if (!date || date === 'N/A') {
    return date || 'N/A'
  }
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric'
  }).format(new Date(date))
}

const formatTime = (date: string) => {
  if (!date || date === 'N/A') {
    return date || 'N/A'
  }
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: true
  })
    .format(new Date(date))
    .replace(/(\d+):(\d+):(\d+)/, '$1:$2')
}

const emit = defineEmits([
  'update:visible-columns',
  'search',
  'search-remove',
  'edit-click',
  'create-click',
  'delete-click',
  'show-click',
  'page'
])
const columns = ref(props.visibleColumns)

watch(
  columns,
  newValue => {
    emit('update:visible-columns', newValue)
  },
  { deep: true }
)

const searchQuery = ref('')

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    emit('search', searchQuery.value.trim())
  }
}

const handleRemove = () => {
  searchQuery.value = ''
  emit('search-remove')
}

const filteredColumns = computed(() => {
  if (props.visibleColumns && Object.keys(props.visibleColumns).length > 0) {
    return props.columns.filter(c => props.visibleColumns[c.header])
  }
  return props.columns
})

const deleteAll = () => {
  if (selectedRows.value.length === 0) return
  deleteByCheck.value = true
  popupData.value = selectedRows.value.map(row => ({
    id: row.id,
    titleDeleted: row.titleDeleted
  }))
}

const isSearchEmpty = computed(() => {
  return !searchQuery.value || searchQuery.value.trim() === ''
})
</script>

<template>
  <div class="flex flex-row px-2 justify-between mb-2">
    <Heading3>
      {{ props.listName }}
    </Heading3>
    <CreateButton v-if="!props.isCreatePopup" :url="props.createUrl" />
    <Button v-else label="Create" icon="pi pi-plus" raised @click="$emit('create-click')" />
  </div>
  <div class="w-full p-4 flex flex-row gap-4">
    <InputText v-model="searchQuery" placeholder="Search..." class="w-full" />
    <Button icon="pi pi-search" class="absolute top-0 right-0 h-full !bg-primary !text-white" @click="handleSearch" />
    <Button icon="pi pi-times" class="absolute top-0 right-0 h-full" :disabled="isSearchEmpty" @click="handleRemove" />
  </div>
  <div class="flex w-full p-4 justify-between items-start">
    <div class="flex gap-4">
      <div v-if="hasAction" class="relative">
        <ActionButton v-if="hasAction" @delete-all="deleteAll" :disabled="selectedRows.length === 0"
          :selected-count="selectedRows.length" />
      </div>

      <div class="flex">
        <slot name="columnFilter"></slot>
      </div>
      <Button v-if="hasMultipleDelete" label="Delete" icon="pi pi-trash" class="h-fit"
        :disabled="selectedRows.length === 0" @click.prevent="deleteAll" />
    </div>
  </div>
  <div v-if="loading" class="w-full h-80 sm:h-96 flex justify-center items-center bg-white rounded-lg">
    <div class="flex flex-col items-center gap-4">
      <svg class="animate-spin h-12 w-12 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none"
        viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
        </path>
      </svg>
      <p class="text-gray-600">Loading data...</p>
    </div>
  </div>
  <DataTable v-else :value="dataObject" v-model:selection="selectedRows" dataKey="id" stripedRows :paginator="false"
    tableStyle="min-width: 50rem">
    <template #empty>
      <div class="w-full h-80 sm:h-96 flex justify-center items-center">
        <Heading4>Opp! No data found.</Heading4>
      </div>
    </template>
    <Column v-if="selectionMode" selectionMode="multiple" headerStyle="width: 3rem"></Column>
    <template v-for="col in filteredColumns" :key="col.field">
      <Column v-if="!col.template" :field="col.field" :header="col.header" class="max-w-sm">
        <template #body="slotProps">
          <template v-if="col.type === 'datetime'">
            <template v-if="
              !slotProps.data[col.field] ||
              slotProps.data[col.field] === 'N/A'
            ">
              <span class="text-gray-500">{{
                slotProps.data[col.field] || 'N/A'
              }}</span>
            </template>
            <div v-else class="flex flex-col gap-2">
              <div class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50">
                <i class="pi pi-calendar text-blue-600 text-xs"></i>
                <span class="text-blue-600">{{
                  formatDate(slotProps.data[col.field])
                }}</span>
              </div>
              <div class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-green-50">
                <i class="pi pi-clock text-green-600 text-xs"></i>
                <span class="text-green-600">{{
                  formatTime(slotProps.data[col.field])
                }}</span>
              </div>
            </div>
          </template>
          <div v-else class="flex flex-row items-center">
            <template v-if="isTruncated">
              <span>{{ cutString(slotProps.data[col.field]) }}</span>
            </template>
            <template v-else>
              <span class="whitespace-pre-line">{{ stripHtml(slotProps.data[col.field]) }}</span>
            </template>
            <Button v-if="col.copyable" icon="pi pi-clone" text rounded severity="secondary" @click="
              copyToClipboard(slotProps.data[col.field], slotProps.data.id)
              " size="small" />
          </div>
        </template>
      </Column>
      <Column v-else class="whitespace-nowrap" :field="col.field" :header="col.header">
        <template #body="slotProps">
          <template v-if="col.field === 'image'">
            <Thumbnail v-if="slotProps.data.image" :image="slotProps.data.image"
              css-image="w-14 h-14 object-cover" />
            <div v-else class="w-14 h-14 bg-gray-100 rounded flex items-center justify-center">
              <span class="text-gray-400 text-xs">No image</span>
            </div>
          </template>
          <template v-if="col.field === 'status'">
            <Tag :value="slotProps.data.status" :severity="getStatusSeverity(slotProps.data.status)" />
          </template>
          <template v-else-if="col.field === 'actions'">
            <Button v-if="btnShow" icon="pi pi-eye" outlined rounded severity="warn" class="mr-2"
              @click="show(slotProps.data)" />
            <Button icon="pi pi-pencil" outlined rounded severity="info" class="mr-2" @click="edit(slotProps.data)" />
            <Button icon="pi pi-trash" outlined rounded severity="danger" @click="deleted(slotProps.data)" />
          </template>
        </template>
      </Column>
    </template>
  </DataTable>
  <Pagination v-if="totalPage > 0" :current-page="currentPage" :url="props.listUrl" :total-records="totalPage"
    :total-pages="lastPage" :rows="perPage" :reload-data="props.reloadDataProp" @page="(page, rows) => emit('page', page, rows)" />
  <template v-if="popupView">
    <Popup css-wrapper="w-[40rem]" @close-popup="disablePopup" :is-popup="popupView" :popup-data="popupData"
      :header="props.header">
      <template #default="slotProps">
        <slot :data="slotProps.data" />
      </template>
    </Popup>
  </template>
  <template v-if="popupDestroy">
    <Popup @delete="deleteRow" @keep="keepData" :title="popupData.titleDeleted" :popup-delete="true"
      :popup-data="popupData" :is-popup="popupDestroy" :header="props.header" :is-loading="isLoading" />
  </template>
  <template v-if="deleteByCheck">
    <Popup @delete="deleteRow" @keep="keepData" :title="popupData.titleDeleted" :popup-delete="true"
      :popup-data="popupData" :is-popup="deleteByCheck" :header="props.header" :is-loading="isLoading" />
  </template>
  <Toast position="bottom-right" />
</template>

<style scoped></style>
