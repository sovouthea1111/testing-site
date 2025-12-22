<script setup lang="ts">
definePageMeta({
  layout: 'admin',
})
import { ref, onMounted } from 'vue'
import TableList from '~/components/admin/TableList.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import Thumbnail from '~/components/admin/Thumbnail.vue'
import Popup from '~/components/admin/Popup.vue'
import CreateForm from './create.vue'
import EditForm from './edit.vue'
import ShowForm from './show.vue'
import Toast from '~/components/admin/Toast.vue'
import { allUsers, deleteUser } from '~/composables/admin/user-api'

const flash = ref({
  message: '',
  status: ''
})
const showToast = ref(false)

const columns = ref([
  { header: 'Image', field: 'image', template: true },
  { header: 'Name', field: 'name', template: false },
  { header: 'Email', field: 'email', template: false },
  {
    header: 'Last Updated',
    field: 'updated_at',
    template: false,
    type: 'datetime'
  },
  { header: 'Action', field: 'actions', template: true }
])

const visibleColumns = ref({
  Image: true,
  Name: true,
  Email: true,
  'Last Updated': true,
  Action: true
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
const isShowPopupOpen = ref(false)
const selectedUserData = ref<any>(null)
const disablePopupActions = ref(false)

const openCreatePopup = () => {
  isCreatePopupOpen.value = true
}

const openEditPopup = (data: any) => {
  selectedUserData.value = data
  isEditPopupOpen.value = true
}

const openShowPopup = (data: any) => {
  selectedUserData.value = data
  isShowPopupOpen.value = true
}

const closePopups = () => {
  isCreatePopupOpen.value = false
  isEditPopupOpen.value = false
  isShowPopupOpen.value = false
  selectedUserData.value = null
}

const handleCreateSuccess = async (data: any) => {
  closePopups()
  if (data) {
    showToast.value = true
    flash.value = {
      message: 'User created successfully',
      status: 'success'
    }
    await refresh()
  }
}

const handleEditSuccess = async () => {
  closePopups()
  showToast.value = true
  flash.value = {
    message: 'User updated successfully',
    status: 'success'
  }
  await refresh()
}

const formatKey = (key: string) => {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
}

const getProperty = <T = any,>(obj: any, key: string): T => {
  return obj?.[key] as T
}

const usersData = ref<any>({
  data: [],
  current_page: 1,
  last_page: 1,
  total: 0,
  per_page: 10
})
const pending = ref(true)
const currentPage = ref(1)
const perPage = ref(10)
const searchQuery = ref('')

const fetchUsers = async (page: number = 1, perPageCount: number = 10, search: string = '') => {
  try {
    pending.value = true
    const response = await allUsers(page, perPageCount, search)
    usersData.value = response.users || { data: [], current_page: 1, last_page: 1, total: 0, per_page: 10 }
    currentPage.value = usersData.value.current_page || 1
  } catch (error) {
    usersData.value = { data: [], current_page: 1, last_page: 1, total: 0, per_page: 10 }
  } finally {
    pending.value = false
  }
}

const refresh = async () => {
  await fetchUsers(currentPage.value, perPage.value, searchQuery.value)
}

const handlePageChange = async (page: number, rows: number = perPage.value) => {
  currentPage.value = page
  perPage.value = rows
  await fetchUsers(page, rows, searchQuery.value)
}

const handleSearch = async (query: string) => {
  searchQuery.value = query
  currentPage.value = 1
  await fetchUsers(1, perPage.value, query)
}

const handleSearchRemove = async () => {
  searchQuery.value = ''
  currentPage.value = 1
  await fetchUsers(1, perPage.value, '')
}

const handleDelete = async (data: any) => {
  try {
    const id = Array.isArray(data) ? data.map(item => item.id) : data.id
    if (Array.isArray(id)) {
      await Promise.all(id.map(userId => deleteUser(userId)))
    } else {
      await deleteUser(id)
    }
    showToast.value = true
    flash.value = {
      message: 'User deleted successfully',
      status: 'success'
    }
    await refresh()
  } catch (error: any) {
    showToast.value = true
    flash.value = {
      message: error?.response?.data?.message || 'Failed to delete user',
      status: 'error'
    }
  }
}

onMounted(() => {
  fetchUsers()
})

useHead({
  title: 'User - Admin',
})
</script>

<template>
  <Toast v-if="showToast" closable :type="flash.status" :message="flash.message" @close="showToast = false" />
  <TableList header="User" :data="usersData" :columns="columns" list-name="User List" list-url="/admin/user"
    create-url="/admin/user/create" edit-url="/admin/user/edit" delete-url="/admin/user/delete" :btn-show="true"
    :visible-columns="visibleColumns" @update:visible-columns="handleColumnVisibilityChange" :is-create-popup="true"
    :is-edit-popup="true" @create-click="openCreatePopup" @edit-click="openEditPopup" @delete-click="handleDelete" @show-click="openShowPopup" 
    @page="handlePageChange" @search="handleSearch" @search-remove="handleSearchRemove"
    :loading="pending">
    <template #default="slotProps">
      <div class="w-full max-w-2xl shadow-md rounded-lg overflow-hidden py-3 px-3">
        <div v-for="item in slotProps" :key="getProperty(item, 'id')">
          <div v-for="(value, key) in item" :key="key" class="grid grid-cols-3 md:grid-cols-4 py-3 px-3 border">
            <Paragraph class="uppercase tracking-wider border-e">
              {{ formatKey(key.toString()) }}
            </Paragraph>
            <Paragraph class="col-span-2 md:col-span-3 px-4">
              <template v-if="key.toString() === 'image'">
                <Thumbnail v-if="typeof value === 'object'" :image="value" />
                <img v-else :src="'/images/' + value" alt="User Image" class="h-14 w-14 object-fill" />
              </template>
              <template v-else>
                {{ value }}
              </template>
            </Paragraph>
          </div>
        </div>
      </div>
    </template>
  </TableList>

  <Popup :is-popup="isCreatePopupOpen" header="Create New User" @close-popup="() => { if (!disablePopupActions) closePopups() }" css-wrapper="w-[60rem] overflow-auto">
    <CreateForm
      @success="handleCreateSuccess"
      @upload-start="() => { disablePopupActions = true }"
      @upload-success="() => { disablePopupActions = false }"
      @upload-cancel="() => { disablePopupActions = false }"
    />
  </Popup>

  <Popup :is-popup="isEditPopupOpen" header="Edit User" @close-popup="() => { if (!disablePopupActions) closePopups() }" css-wrapper="w-[60rem] overflow-auto">
    <EditForm
      :user-data="selectedUserData"
      @success="handleEditSuccess"
      @upload-start="() => { disablePopupActions = true }"
      @upload-success="() => { disablePopupActions = false }"
      @upload-cancel="() => { disablePopupActions = false }"
    />
  </Popup>

  <Popup :is-popup="isShowPopupOpen" header="User Details" @close-popup="closePopups" css-wrapper="w-[60rem] overflow-auto">
    <ShowForm v-if="selectedUserData" :user-data="selectedUserData" @close="closePopups" />
  </Popup>
</template>

<style scoped></style>
