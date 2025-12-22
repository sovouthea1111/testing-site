<script setup lang="ts">
  definePageMeta({
    layout: 'admin'
  })
  import { ref } from 'vue'
  import TableList from '~/components/admin/TableList.vue'
  import { allAbouts, deleteAbout } from '~/composables/admin/about-api'
  import type { AboutField } from '~/types/about'
  import CreatePopup from '~/pages/admin/about/create.vue'
  import EditPopup from '~/pages/admin/about/edit.vue'
  import Toast from '~/components/admin/Toast.vue'

  const columns = ref([
    { header: 'Image', field: 'image', template: true },
    { header: 'Title', field: 'title', template: false },
    { header: 'Description', field: 'description', template: false },
    { header: 'Url', field: 'urlSection', template: false },
    { header: 'Hero', field: 'heroSectionName', template: false },
    {
      header: 'Last Updated',
      field: 'updated_at',
      template: false,
      type: 'datetime'
    },
    { header: 'Action', field: 'actions', template: true }
  ])

  const isCreatePopupShow = ref(false)
  const isEditPopupShow = ref(false)
  const pending = ref(false)
  const currentPage = ref(1)
  const perPage = ref(10)
  const searchQuery = ref('')
  const showToast = ref(false)
  const flash = ref({
    message: '',
    status: ''
  })

  const abouts = ref<any>({
    data: [],
    current_page: 1,
    last_page: 1,
    total: 0,
    per_page: 10
  })
  const editAboutData = ref<AboutField>({})
  const openCreatePopup = () => {
    isCreatePopupShow.value = true
  }
  const closeCreatePopup = () => {
    isCreatePopupShow.value = false
  }
  const handleCreateSubmit = async (response: any) => {
    isCreatePopupShow.value = false
    await fetchAbouts(currentPage.value, perPage.value, searchQuery.value)
    if (response) {
      flash.value = {
        message: response.data?.message || 'About created successfully',
        status: 'success'
      }
      showToast.value = true
      setTimeout(() => {
        showToast.value = false
      }, 3000)
    }
  }
  const openEditPopup = (data: AboutField) => {
    isEditPopupShow.value = true
    editAboutData.value = data
  }
  const closeEditPopup = () => {
    isEditPopupShow.value = false
  }
  const handleEditSubmit = async (response: any) => {
    isEditPopupShow.value = false
    await fetchAbouts(currentPage.value, perPage.value, searchQuery.value)
    if (response) {
      flash.value = {
        message: response.data?.message || 'About updated successfully',
        status: 'success'
      }
      showToast.value = true
      setTimeout(() => {
        showToast.value = false
      }, 3000)
    }
  }

  const handleUploadSuccess = (response: any) => {
    const data = response.response.data;
    
    if (data) {
      
      flash.value = {
        message: data.success || 'Image uploaded successfully',
        status: 'success'
      }
      showToast.value = true
      setTimeout(() => {
        showToast.value = false
      }, 3000)
    }
  }

  const fetchAbouts = async (
    page: number = 1,
    perPageCount: number = 10,
    search: string = ''
  ) => {
    try {
      pending.value = true
      const response = await allAbouts(page, perPageCount, search)
      abouts.value = response.data || {
        data: [],
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 10
      }
      currentPage.value = abouts.value.current_page || 1
    } catch (error) {
      abouts.value = {
        data: [],
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 10
      }
    } finally {
      pending.value = false
    }
  }
  const handleDeleteClick = async (data: any) => {
    if (data) {
      const items = Array.isArray(data) ? data : [data]
      const responses = await Promise.all(
        items.map((item: any) => deleteAbout(item.id))
      )
      if (responses) {
        await fetchAbouts(currentPage.value, perPage.value, searchQuery.value)
        flash.value = {
          message: responses[0]?.data?.message || 'About deleted successfully',
          status: 'success'
        }
        showToast.value = true
        setTimeout(() => {
          showToast.value = false
        }, 3000)
      }
    }
  }
  const handlePageChange = async (
    page: number,
    rows: number = perPage.value
  ) => {
    currentPage.value = page
    perPage.value = rows
    await fetchAbouts(page, rows, searchQuery.value)
  }
  const handleSearch = async (query: string) => {
    searchQuery.value = query
    currentPage.value = 1
    await fetchAbouts(1, perPage.value, query)
  }
  const handleSearchRemove = async () => {
    searchQuery.value = ''
    currentPage.value = 1
    await fetchAbouts(1, perPage.value, '')
  }
  onMounted(() => {
    fetchAbouts()
  })
</script>

<template>
  <Toast
    class="fixed z-[9999]"
    v-if="showToast"
    :message="flash.message"
    :type="flash.status"
    @close="showToast = false"
  />
  <TableList
    header="About"
    :data="abouts ?? []"
    :columns="columns"
    list-name="About List"
    list-url="/admin/pages/about"
    create-url="/admin/pages/about/create"
    edit-url="/admin/pages/about/edit"
    delete-url="/admin/pages/about/delete"
    :btn-show="false"
    :is-create-popup="true"
    :is-edit-popup="true"
    @create-click="openCreatePopup"
    @edit-click="openEditPopup"
    @delete-click="handleDeleteClick"
    @search="handleSearch"
    @search-remove="handleSearchRemove"
    @page="handlePageChange"
    :loading="pending"
    reload-data-prop="abouts"
  >
  </TableList>
  <CreatePopup
    :is-popup="isCreatePopupShow"
    @close-popup="closeCreatePopup"
    @submit="handleCreateSubmit"
    @upload-success="handleUploadSuccess"
  />
  <EditPopup
    :is-popup="isEditPopupShow"
    :about-data="editAboutData"
    @close-popup="closeEditPopup"
    @submit="handleEditSubmit"
    @upload-success="handleUploadSuccess"
  />
</template>
