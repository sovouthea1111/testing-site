<script setup lang="ts">
  definePageMeta({
    layout: 'admin'
  })

  import TableList from '~/components/admin/TableList.vue'
  import { ref, onMounted } from 'vue'
  import {
    allMenuSections,
    deleteMenuSection
  } from '~/composables/admin/menu-section'
  import CreateForm from '~/pages/admin/menu-section/create.vue'
  import EditForm from '~/pages/admin/menu-section/edit.vue'
  import Toast from '~/components/admin/Toast.vue'

  const columns = ref([
    { header: 'Image', field: 'image', template: true },
    { header: 'Title', field: 'title', template: false },
    { header: 'Category', field: 'category', template: false },
    { header: 'Sub Category', field: 'subCategory', template: false },
    {
      header: 'Last Updated',
      field: 'updated_at',
      template: false,
      type: 'datetime'
    },
    { header: 'Action', field: 'actions', template: true }
  ])

  const isCreatePopupOpen = ref(false)
  const isEditPopupOpen = ref(false)
  const selectedMenuSection = ref<any>(null)
  const currentPage = ref(1)
  const perPage = ref(10)
  const searchQuery = ref('')
  const showToast = ref(false)
  const pending = ref(false)

  const menuSections = ref<any>({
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

  const closePopups = () => {
    isCreatePopupOpen.value = false
    isEditPopupOpen.value = false
    selectedMenuSection.value = null
  }

  const popupCreate = () => {
    isCreatePopupOpen.value = true
  }
  const hideCreateForm = ref(false)
  const hideEditForm = ref(false)
  const disablePopupActions = ref(false)
  const setIndexToast = (message: string, status: string) => {
    flash.value = { message, status }
    showToast.value = true
    setTimeout(() => {
      showToast.value = false
    }, 3000)
  }
  const onCreateUploadStart = () => {
    hideCreateForm.value = true
    disablePopupActions.value = true
  }
  const onCreateUploadSuccess = (response: any) => {
    
    const message = response?.response?.data; 
    if (message) {
      hideCreateForm.value = false
      disablePopupActions.value = false
      flash.value = {
        message: message.success || 'Image uploaded successfully',
        status: 'success'
      }
      showToast.value = true
      setTimeout(() => {
        showToast.value = false
      }, 3000)
    }
  }
  const onCreateUploadCancel = () => {
    hideCreateForm.value = false
    disablePopupActions.value = false
  }
  const onEditUploadStart = () => {
    hideEditForm.value = true
    disablePopupActions.value = true
    isEditPopupOpen.value = false
  }
  const onEditUploadSuccess = (response: any) => {
    const message = response?.response?.data; 
    
    if (message) {
      hideEditForm.value = false
      disablePopupActions.value = false
      isEditPopupOpen.value = true
      flash.value = {
        message: message.success || 'Image uploaded successfully',
        status: 'success'
      }
      showToast.value = true
      setTimeout(() => {
        showToast.value = false
      }, 3000)
    }
  }
  const onEditUploadCancel = () => {
    hideEditForm.value = false
    disablePopupActions.value = false
    isEditPopupOpen.value = true
  }

  const PopupEdit = (data: any) => {
    selectedMenuSection.value = data
    isEditPopupOpen.value = true
  }
  const handleCreateSuccess = async (response: any) => {
    if (response) {
      closePopups()
      await fetchMenuSections(
        currentPage.value,
        perPage.value,
        searchQuery.value
      )
      flash.value = {
        message: 'Menu Section created successfully',
        status: 'success'
      }
      showToast.value = true
      setTimeout(() => {
        showToast.value = false
      }, 3000)
    }
  }
  const handleEditSuccess = async (data: any) => {
    if (data) {
      closePopups()
      await fetchMenuSections(
        currentPage.value,
        perPage.value,
        searchQuery.value
      )
      flash.value = {
        message: 'Menu Section updated successfully',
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
      const responses = await Promise.all(
        items.map((item: any) => deleteMenuSection(item.id))
      )
      if (responses) {
        await fetchMenuSections(
          currentPage.value,
          perPage.value,
          searchQuery.value
        )
        flash.value = {
          message:
            responses[0]?.data?.message || 'Menu Section deleted successfully',
          status: 'success'
        }
        showToast.value = true
        setTimeout(() => {
          showToast.value = false
        }, 3000)
      }
    }
  }
  const fetchMenuSections = async (
    page: number = 1,
    perPageCount: number = 10,
    search: string = ''
  ) => {
    try {
      pending.value = true
      const response = await allMenuSections(page, perPageCount, search)

      menuSections.value = response.data || {
        data: [],
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 10
      }
      currentPage.value = menuSections.value.current_page || 1
    } catch (error) {
      menuSections.value = {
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
  const handlePageChange = async (
    page: number,
    rows: number = perPage.value
  ) => {
    currentPage.value = page
    perPage.value = rows
    await fetchMenuSections(page, rows, searchQuery.value)
  }
  const handleSearch = async (query: string) => {
    searchQuery.value = query
    currentPage.value = 1
    await fetchMenuSections(1, perPage.value, query)
  }
  const handleSearchRemove = async () => {
    searchQuery.value = ''
    currentPage.value = 1
    await fetchMenuSections(1, perPage.value, '')
  }
  onMounted(() => {
    fetchMenuSections()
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
    header="Hero Section"
    :data="menuSections ?? []"
    :columns="columns"
    list-name="Hero Section List"
    list-url="/admin/menu-section"
    create-url="/admin/menu-section/create"
    edit-url="/admin/menu-section/edit"
    delete-url="/admin/menu-section/delete"
    :btn-show="false"
    :is-create-popup="true"
    :is-edit-popup="true"
    @create-click="popupCreate"
    @edit-click="PopupEdit"
    @delete-click="handleDelete"
    @search="handleSearch"
    @search-remove="handleSearchRemove"
    @page="handlePageChange"
    :loading="pending"
    reload-data-prop="menuSections"
  >
  </TableList>
  <div class="w-full">
    <CreateForm
      :is-popup="isCreatePopupOpen"
      header="Create Menu Section"
      @close-popup="
        () => {
          if (!disablePopupActions) closePopups()
        }
      "
      @success="handleCreateSuccess"
      @cancel="closePopups"
      @upload-start="onCreateUploadStart"
      @upload-success="onCreateUploadSuccess"
      @upload-cancel="onCreateUploadCancel"
    />
    <EditForm
      :is-popup="isEditPopupOpen"
      header="Edit Menu Section"
      :menu="selectedMenuSection"
      @close-popup="
        () => {
          if (!disablePopupActions) closePopups()
        }
      "
      @success="handleEditSuccess"
      @cancel="closePopups"
      @upload-start="onEditUploadStart"
      @upload-success="onEditUploadSuccess"
      @upload-cancel="onEditUploadCancel"
    />
  </div>
</template>

<style scoped></style>
