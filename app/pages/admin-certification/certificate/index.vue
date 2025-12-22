<script setup lang="ts">
definePageMeta({
    layout: 'admin-certification-layout',
})
import { ref, computed, onMounted } from 'vue'
import TableList from '~/components/admin/TableList.vue'
import ColumnToggle from '~/components/admin/dataTable/ColumnToggle.vue'
import ColumnFilter from '~/components/admin/dataTable/ColumnFilter.vue'
import { allCertificates, deleteCertificate } from '~/composables/admin/cert-verification'
import Popup from '~/components/admin/Popup.vue'
import CreateForm from '~/pages/admin/cert-verification/create.vue'
import EditForm from '~/pages/admin/cert-verification/edit.vue'
import Toast from '~/components/admin/Toast.vue'
import CertificateDetail from '~/components/admin/certificate/CertificateDetail.vue'

const isCreatePopupOpen = ref(false)
const isEditPopupOpen = ref(false)
const isShowCertificateDetail = ref(false)
const showToast = ref(false)
const currentPage = ref(1)
const perPage = ref(10)
const searchQuery = ref('')
const pending = ref(false)
const activeFilters = ref<Record<string, string>>({})

const flash = ref({
    message: '',
    status: ''
})


interface Certificate {
    id: number | string
    certificate_number: string
    company_name: string
    company_id?: number | string
    country_name: string
    country_flag: string
    scope: string
    scheme: string
    expiry_date: string
    registration_date: string
    updated_at: string
    address: string
    address_two?: string
    address_three?: string
}


const columns = ref([
    {
        header: 'Certificate No.',
        field: 'certificate_number',
        template: false,
        copyable: true
    },
    { header: 'Company Name', field: 'company_name', template: false },
    {
        header: 'Expiration Date',
        field: 'expiry_date',
        template: false,
        type: 'datetime'
    },
    {
        header: 'Registration Date',
        field: 'registration_date',
        template: false,
        type: 'datetime'
    },
    {
        header: 'Last Updated',
        field: 'updated_at',
        template: false,
        type: 'datetime'
    },
    { header: 'Actions', field: 'actions', template: true }
])

const visibleColumns = ref({
    'Certificate No.': true,
    'Company Name': true,
    'Expiration Date': true,
    'Registration Date': true,
    'Last Updated': true,
    Actions: true
})

const filterByColumns = ref({
    Number: true,
    Company: true,
    'Registration Date': true,
    'Expiry Date': true,
    Scope: true
})
const certificatesData = ref<any>({
  data: [],
  current_page: 1,
  last_page: 1,
  total: 0,
  per_page: 10
})
const handleColumnVisibilityChange = (newVisibility: any) => {
    visibleColumns.value = newVisibility
    columns.value = columns.value.map(col => ({
        ...col,
        visible: newVisibility[col.header]
    }))
}

const showFilterButton = computed(() => {
    return columns.value.length > 0
})


const selectedCertificate = ref<Certificate | null>(null)

const openCreatePopup = () => {
    isCreatePopupOpen.value = true
}

const openEditPopup = (certificate: Certificate) => {
    selectedCertificate.value = certificate
    isEditPopupOpen.value = true
}

const closePopups = () => {
    isCreatePopupOpen.value = false
    isEditPopupOpen.value = false
    selectedCertificate.value = null
}

const onOperationSuccess = (message: string) => {
  closePopups()
  if (message) {
    fetchCertificates(currentPage.value, perPage.value, searchQuery.value, activeFilters.value)
    flash.value = {
      message,
      status: 'success'
    }
  }
    showToast.value = true
    setTimeout(() => {
        showToast.value = false
    }, 3000)
}

const handleCreateSuccess = (data: any) => {
    if (data) onOperationSuccess('Certificate created successfully')
}

const handleEditSuccess = (data: any) => {
    if (data) onOperationSuccess('Certificate edited successfully')
}

const handleDelete = async (data: any) => {
  try {
    const items = Array.isArray(data) ? data : [data]
    const responses = await Promise.all(items.map((item: any) => deleteCertificate(item.id)))
    if (responses) {
      await fetchCertificates(currentPage.value, perPage.value, searchQuery.value, activeFilters.value)
      flash.value = {
        message: responses[0]?.data?.message || 'Certificate deleted successfully',
        status: 'success'
      }
      showToast.value = true
            setTimeout(() => {
                showToast.value = false
            }, 3000)
        }
    } catch (error: any) {
        flash.value = {
            message: error?.response?.data?.message || 'Failed to delete certificate',
            status: 'error'
        }
        showToast.value = true
        setTimeout(() => {
            showToast.value = false
        }, 3000)
    }
}

const openShowPopup = (data: any) => {
    selectedCertificate.value = data
    isShowCertificateDetail.value = true
}
const fetchCertificates = async (page: number = 1, perPageCount: number = 10, search: string = '', filters: Record<string, string> = {}) => {
  try {
    pending.value = true
    const response = await allCertificates(page, perPageCount, search, filters)
    certificatesData.value = response.data || { data: [], current_page: 1, last_page: 1, total: 0, per_page: 10 }
    currentPage.value = certificatesData.value.current_page || 1
  } catch (error) {
    certificatesData.value = { data: [], current_page: 1, last_page: 1, total: 0, per_page: 10 }
  } finally {
    pending.value = false
  }
}
const handlePageChange = async (page: number, rows: number = perPage.value) => {
  currentPage.value = page
  perPage.value = rows
  await fetchCertificates(page, rows, searchQuery.value, activeFilters.value)
}
const handleSearch = async (query: string) => {
  searchQuery.value = query
  currentPage.value = 1
  await fetchCertificates(1, perPage.value, query, activeFilters.value)
}
const handleSearchRemove = async () => {
  searchQuery.value = ''
  currentPage.value = 1
  await fetchCertificates(1, perPage.value, '', activeFilters.value)
}
const handleFilterApply = async (filters: Record<string, string>) => {
  activeFilters.value = filters
  currentPage.value = 1
  await fetchCertificates(1, perPage.value, searchQuery.value, filters)
}
const handleFilterRemove = async () => {
  activeFilters.value = {}
  currentPage.value = 1
  await fetchCertificates(1, perPage.value, searchQuery.value, {})
}

onMounted(() => {
  fetchCertificates()
})
</script>

<template>
    <Toast v-if="showToast" :message="flash.message" :type="flash.status"
        @close="showToast = false" />
    <TableList header="Certificate" :data="certificatesData ?? []" :columns="columns" list-name="Certificate List"
        list-url="/admin-certification/certificate" create-url="/admin-certification/certificate/create" edit-url="/admin-certification/certificate/edit"
        delete-url="/admin-certification/certificate/delete" :visible-columns="visibleColumns"
        @update:visible-columns="handleColumnVisibilityChange" :is-create-popup="true" :is-edit-popup="true"
        :is-popup="true" @show-click="openShowPopup" @edit-click="openEditPopup" @create-click="openCreatePopup"
        @delete-click="handleDelete" has-visibility btn-show selection-mode has-multiple-delete 
        reload-data-prop="certificates" @search="handleSearch" @search-remove="handleSearchRemove" @page="handlePageChange" :loading="pending" >
        <template #columnFilter>
            <div class="flex flex-row gap-2 mb-2">
                <ColumnFilter v-if="showFilterButton" :filter-columns="[
                    {
                        key: 'certificate_number',
                        label: 'Number',
                        type: 'text' as const
                    },
                    {
                        key: 'company_name',
                        label: 'Company',
                        type: 'text' as const
                    },
                    {
                        key: 'registration_date',
                        label: 'Registration Date',
                        type: 'date' as const
                    },
                    {
                        key: 'expiry_date',
                        label: 'Expiry Date',
                        type: 'date' as const
                    },
                    { key: 'scope', label: 'Scope', type: 'text' as const }
                ].filter(
                    col =>
                        filterByColumns[col.label as keyof typeof filterByColumns]
                )
                    " @apply="handleFilterApply" @remove="handleFilterRemove" />
                <ColumnToggle v-model="visibleColumns" />
            </div>
        </template>
    </TableList>
    <Popup :is-popup="isCreatePopupOpen" header="Create Certificate" @close-popup="closePopups" css-wrapper="w-[60rem]">
        <CreateForm @success="handleCreateSuccess" @cancel="closePopups" />
    </Popup>
    <Popup :is-popup="isEditPopupOpen" header="Edit Certificate" @close-popup="closePopups" css-wrapper="w-[60rem]">
        <EditForm :certificate="selectedCertificate || {}" @success="handleEditSuccess" @cancel="closePopups" />
    </Popup>
    <CertificateDetail :certificate="selectedCertificate || {}" :is-visible="isShowCertificateDetail"
        @update:is-visible="isShowCertificateDetail = false" />
</template>
