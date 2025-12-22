<script setup lang="ts">
  definePageMeta({
    layout: 'admin'
  })

  import { ref, onMounted } from 'vue'
  import TableList from '~/components/admin/TableList.vue'
  import { allCategories, deleteCategory } from '~/composables/admin/category'
  import Toast from '~/components/admin/Toast.vue'
  import CreateForm from '~/pages/admin/category/create.vue'
  import EditForm from '~/pages/admin/category/edit.vue'

  const columns = ref([
    { header: 'Name', field: 'name', template: false },
    { header: 'Url', field: 'url', template: false },
    { header: 'SubCategory', field: 'subCategoryNames', template: false },
    {
      header: 'Last Updated',
      field: 'updated_at',
      template: false,
      type: 'datetime'
    },
    { header: 'Action', field: 'actions', template: true }
  ])

  const showToast = ref(false)
  const isCreatePopupOpen = ref(false)
  const isEditPopupOpen = ref(false)
  const pending = ref(false)
  const selectedCategory = ref()
  const currentPage = ref(1)
  const perPage = ref(10)
  const searchQuery = ref('')
  const flash = ref({
    message: '',
    status: ''
  })

  const CategoryData = ref<any>({
    data: [],
    current_page: 1,
    last_page: 1,
    total: 0,
    per_page: 10
  })

  const closePopups = () => {
    isCreatePopupOpen.value = false
    isEditPopupOpen.value = false
  }

  const showCreatePopup = () => {
    isCreatePopupOpen.value = true
  }

  const showEditPopup = (category: any) => {
    selectedCategory.value = category
    isEditPopupOpen.value = true
  }

  const handleCreateSuccess = async (response: any) => {
    if (response) {
      closePopups()
      await fetchCategories(currentPage.value, perPage.value, searchQuery.value)
      flash.value = {
        message: 'Category created successfully',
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
      await fetchCategories(currentPage.value, perPage.value, searchQuery.value)
      flash.value = {
        message: 'Category updated successfully',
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
        items.map((item: any) => deleteCategory(item.id))
      )
      if (responses) {
        await fetchCategories(
          currentPage.value,
          perPage.value,
          searchQuery.value
        )
        flash.value = {
          message:
            responses[0]?.data?.message || 'Category deleted successfully',
          status: 'success'
        }
        showToast.value = true
        setTimeout(() => {
          showToast.value = false
        }, 3000)
      }
    }
  }

  const fetchCategories = async (
    page: number = 1,
    perPageCount: number = 10,
    search: string = ''
  ) => {
    try {
      pending.value = true
      const response = await allCategories(page, perPageCount, search)

      CategoryData.value = response.data || {
        data: [],
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 10
      }
      currentPage.value = CategoryData.value.current_page || 1
    } catch (error) {
      CategoryData.value = {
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
    await fetchCategories(page, rows, searchQuery.value)
  }
  const handleSearch = async (query: string) => {
    searchQuery.value = query
    currentPage.value = 1
    await fetchCategories(1, perPage.value, query)
  }
  const handleSearchRemove = async () => {
    searchQuery.value = ''
    currentPage.value = 1
    await fetchCategories(1, perPage.value, '')
  }
  onMounted(() => {
    fetchCategories()
  })
</script>

<template>
  <Toast
    v-if="showToast"
    :message="flash.message"
    :type="flash.status"
    @close="showToast = false"
  />
  <TableList
    header="Category"
    :data="CategoryData ?? []"
    list-url="/admin/categories"
    create-url="/admin/categories/create"
    edit-url="/admin/categories/edit"
    delete-url="/admin/categories/delete"
    :columns="columns"
    list-name="Category List"
    :btn-show="false"
    reload-data-prop="categories"
    :is-create-popup="true"
    :is-edit-popup="true"
    :loading="pending"
    @search="handleSearch"
    @search-remove="handleSearchRemove"
    @page="handlePageChange"
    @create-click="showCreatePopup"
    @edit-click="showEditPopup"
    @delete-click="handleDelete"
  >
  </TableList>
  <Popup
    :is-popup="isCreatePopupOpen"
    header="Create Category"
    @close-popup="closePopups"
    css-wrapper="w-[60rem]"
  >
    <CreateForm @success="handleCreateSuccess" @cancel="closePopups" />
  </Popup>
  <Popup
    :is-popup="isEditPopupOpen"
    header="Edit Category"
    @close-popup="closePopups"
    css-wrapper="w-[60rem]"
  >
    <EditForm
      :category="selectedCategory"
      @success="handleEditSuccess"
      @cancel="closePopups"
    />
  </Popup>
</template>

<style scoped></style>
