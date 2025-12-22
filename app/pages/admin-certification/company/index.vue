<script setup lang="ts">

definePageMeta({
  layout: 'admin-certification-layout',
})


import { ref, onMounted } from 'vue'
import TableList from '~/components/admin/TableList.vue';
import Popup from '~/components/admin/Popup.vue';
import CreateForm from '~/pages/admin/company/create.vue';
import EditForm from '~/pages/admin/company/edit.vue';
import { allCompanies, deleteCompany } from '~/composables/admin/company-api';
import Toast from '~/components/admin/Toast.vue';
import CompanyDetail from '~/components/admin/company/CompanyDetail.vue';

const flash = ref({
  message: '',
  status: ''
})
const showToast = ref(false)
const isShowPopupOpen = ref(false)
const currentPage = ref(1)
const perPage = ref(10)
const searchQuery = ref('')
const columns = ref([
  { header: 'Name', field: 'name', template: false },
  { header: 'Country', field: 'country_name', template: false },
  { header: 'Scope', field: 'scope', template: false },
  { header: 'Scheme', field: 'scheme', template: false },
  {
    header: 'Last Updated',
    field: 'updated_at',
    template: false,
    type: 'datetime'
  },
  { header: 'Action', field: 'actions', template: true }
])

const visibleColumns = ref({
  Name: true,
  Country: true,
  Scope: true,
  Scheme: true,
  'Last Updated': true,
  Action: true
})

const companiesData = ref<any>({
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

const isCreatePopupOpen = ref(false)
const isEditPopupOpen = ref(false)
const selectedCompany = ref<any>(null)
const pending = ref(false)


const openShowPopup = (data: any) => {
  selectedCompany.value = data
  isShowPopupOpen.value = true
}
const openCreatePopup = () => {
  isCreatePopupOpen.value = true
}

const openEditPopup = (data: any) => {
  selectedCompany.value = data
  isEditPopupOpen.value = true
}

const closePopups = () => {
  isCreatePopupOpen.value = false
  isEditPopupOpen.value = false
  selectedCompany.value = null
}

const handleSuccess = async (data: any) => {
  closePopups()
  if (data) {
    await fetchCompanies(currentPage.value, perPage.value, searchQuery.value)
    flash.value = {
      message: 'Company created successfully',
      status: 'success'
    }
    showToast.value = true
    setTimeout(() => {
      showToast.value = false
    }, 3000)
  }
}

const handleEditSuccess = async (data: any) => {
  closePopups()
  if (data) {
    await fetchCompanies(currentPage.value, perPage.value, searchQuery.value)
    flash.value = {
      message: 'Company edited successfully',
      status: 'success'
    }
    showToast.value = true
    setTimeout(() => {
      showToast.value = false
    }, 3000)
  }
}

const handleDelete = async (data: any) => {
  closePopups()
  if (data) {
    const items = Array.isArray(data) ? data : [data]
    const responses = await Promise.all(items.map((item: any) => deleteCompany(item.id)))
    if (responses) {
      await fetchCompanies(currentPage.value, perPage.value, searchQuery.value)
      flash.value = {
        message: responses[0]?.data?.message || 'Company deleted successfully',
        status: 'success'
      }
      showToast.value = true
      setTimeout(() => {
        showToast.value = false
      }, 3000)
    }
  }
}

const fetchCompanies = async (page: number = 1, perPageCount: number = 10, search: string = '') => {
  try {
    pending.value = true
    const response = await allCompanies(page, perPageCount, search)
    companiesData.value = response.data || { data: [], current_page: 1, last_page: 1, total: 0, per_page: 10 }
    currentPage.value = companiesData.value.current_page || 1
  } catch (error) {
    companiesData.value = { data: [], current_page: 1, last_page: 1, total: 0, per_page: 10 }
  } finally {
    pending.value = false
  }
}
const handlePageChange = async (page: number, rows: number = perPage.value) => {
  currentPage.value = page
  perPage.value = rows
  await fetchCompanies(page, rows, searchQuery.value)
}
const handleSearch = async (query: string) => {
  searchQuery.value = query
  currentPage.value = 1
  await fetchCompanies(1, perPage.value, query)
}
const handleSearchRemove = async () => {
  searchQuery.value = ''
  currentPage.value = 1
  await fetchCompanies(1, perPage.value, '')
}

onMounted(() => {
  fetchCompanies()
})
</script>

<template>
  <Toast v-if="showToast" :message="flash.message" :type="flash.status"
    @close="showToast = false" />
  <TableList header="Company" :data="companiesData ?? []" :columns="columns" list-name="Company List"
    list-url="/admin-certification/company" create-url="/admin-certification/company/create" edit-url="/admin-certification/company/edit"
    delete-url="/admin-certification/company/delete" :visible-columns="visibleColumns" @show-click="openShowPopup"
    @update:visible-columns="handleColumnVisibilityChange" :btn-show="true" :is-create-popup="true"
    :is-show-popup="true" :is-edit-popup="true" @create-click="openCreatePopup" @edit-click="openEditPopup"
    @delete-click="handleDelete" @search="handleSearch" @search-remove="handleSearchRemove" @page="handlePageChange" :loading="pending">
  </TableList>

  <Popup :is-popup="isCreatePopupOpen" header="Create Company" @close-popup="closePopups" css-wrapper="w-[60rem]">
    <CreateForm @success="handleSuccess" @cancel="closePopups" />
  </Popup>

  <Popup :is-popup="isEditPopupOpen" header="Edit Company" @close-popup="closePopups" css-wrapper="w-[60rem]">
    <EditForm :company="selectedCompany" @success="handleEditSuccess" @cancel="closePopups" />
  </Popup>
  <CompanyDetail :companyDetail="selectedCompany" :is-visible="isShowPopupOpen"
    @update:isVisible="isShowPopupOpen = false" />
</template>

<style scoped></style>
