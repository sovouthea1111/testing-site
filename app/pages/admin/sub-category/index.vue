<script setup lang="ts">
definePageMeta({
    layout: 'admin',
})

import { ref, onMounted } from 'vue'
import TableList from '~/components/admin/TableList.vue'
import { allSubCategories, deleteSubCategory } from '~/composables/admin/sub-category'
import CreateForm from '~/pages/admin/sub-category/create.vue'
import EditForm from '~/pages/admin/sub-category/edit.vue'
import Popup from '~/components/admin/Popup.vue'
import Toast from '~/components/admin/Toast.vue'

const columns = ref([
    { header: 'Name', field: 'name', template: false },
    { header: 'Url', field: 'url', template: false },
    { header: 'Status', field: 'status', template: false },
    { header: 'Actions', field: 'actions', template: true }
])

const isCreatePopupOpen = ref(false)
const isEditPopupOpen = ref(false)
const showToast = ref(false)
const pending = ref(false)

const subCategories = ref<any>({
  data: [],
  current_page: 1,
  last_page: 1,
  total: 0,
  per_page: 10
})

const flash = ref({
    message: '',
    status: ''
})
const currentPage = ref(1)
const perPage = ref(10)
const searchQuery = ref('')
const selectedSubCategory = ref<any>(null)


const closePopups = () => {
  isCreatePopupOpen.value = false
  isEditPopupOpen.value = false
  selectedSubCategory.value = null
}

const popupCreate = () => {
    isCreatePopupOpen.value = true
}

const PopupEdit = (data: any) => {
    selectedSubCategory.value = data
    isEditPopupOpen.value = true
}

const handleCreateSuccess = async (response: any) => {

    if (response) {
         closePopups()
        await fetchSubCategories(currentPage.value, perPage.value, searchQuery.value)
        flash.value = {
            message: 'Sub Category created successfully',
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
    await fetchSubCategories(currentPage.value, perPage.value, searchQuery.value)
    flash.value = {
      message: 'Sub Category updated successfully',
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
    const responses = await Promise.all(items.map((item: any) => deleteSubCategory(item.id)))
    if (responses) {
      await fetchSubCategories(currentPage.value, perPage.value, searchQuery.value)
      flash.value = {
        message: responses[0]?.data?.message || 'Sub Category deleted successfully',
        status: 'success'
      }
      showToast.value = true
      setTimeout(() => {
        showToast.value = false
      }, 3000)
    }
  }
}
const fetchSubCategories = async (page: number = 1, perPageCount: number = 10, search: string = '') => {
  try {
    pending.value = true
    const response = await allSubCategories(page, perPageCount, search)
    
    subCategories.value = response.data || { data: [], current_page: 1, last_page: 1, total: 0, per_page: 10 }
    currentPage.value = subCategories.value.current_page || 1
  } catch (error) {
    subCategories.value = { data: [], current_page: 1, last_page: 1, total: 0, per_page: 10 }
  } finally {
    pending.value = false
  }
}

const handlePageChange = async (page: number, rows: number = perPage.value) => {
  currentPage.value = page
  perPage.value = rows
  await fetchSubCategories(page, rows, searchQuery.value)
}
const handleSearch = async (query: string) => {
  searchQuery.value = query
  currentPage.value = 1
  await fetchSubCategories(1, perPage.value, query)
}
const handleSearchRemove = async () => {
  searchQuery.value = ''
  currentPage.value = 1
  await fetchSubCategories(1, perPage.value, '')
}


onMounted(() => {
  fetchSubCategories()
})

</script>

<template>
  <Toast v-if="showToast" :message="flash.message" :type="flash.status" @close="showToast = false" />
    <TableList header="Sub Category" :data="subCategories || []" list-url="/admin/sub-category"
        create-url="/admin/sub-category/create" edit-url="/admin/sub-category/edit"
        delete-url="/admin/sub-category/delete" :columns="columns" list-name="Sub Category List"
        :loading="pending" :is-create-popup="true" :is-edit-popup="true"
        @create-click="popupCreate" @edit-click="PopupEdit"
        @delete-click="handleDelete" @search="handleSearch" @search-remove="handleSearchRemove" @page="handlePageChange"
        reload-data-prop="subCategories">
    </TableList>
  <Popup :is-popup="isCreatePopupOpen" header="Create Sub Category" @close-popup="closePopups" css-wrapper="w-[60rem]">
    <CreateForm @success="handleCreateSuccess" @cancel="closePopups" />
  </Popup>
  <Popup :is-popup="isEditPopupOpen" header="Edit Sub Category" @close-popup="closePopups" css-wrapper="w-[60rem]">
    <EditForm :sub-category="selectedSubCategory" @success="handleEditSuccess" @cancel="closePopups" />
  </Popup>
</template>

<style scoped></style>
