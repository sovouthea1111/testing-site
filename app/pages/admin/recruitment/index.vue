<script setup lang="ts">
definePageMeta({
    layout: 'admin',
})
import { ref, onMounted } from 'vue'
import TableList from '~/components/admin/TableList.vue'
import Popup from '~/components/admin/Popup.vue'
import CreateForm from './create.vue'
import EditForm from './edit.vue'
import Toast from '~/components/admin/Toast.vue'
import { allRecruitments, deleteRecruitment } from '~/composables/admin/recruitment-api'

const flash = ref({
    message: '',
    status: ''
})
const showToast = ref(false)

const columns = ref([
    { header: 'Title', field: 'title', template: false },
    { header: 'Description', field: 'description', template: false },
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
const selectedRecruitmentData = ref<any>(null)

const openCreatePopup = () => {
    isCreatePopupOpen.value = true
}

const openEditPopup = (data: any) => {
    selectedRecruitmentData.value = data
    isEditPopupOpen.value = true
}

const closePopups = () => {
    isCreatePopupOpen.value = false
    isEditPopupOpen.value = false
    selectedRecruitmentData.value = null
}

const handleCreateSuccess = async (data: any) => {
    closePopups()
    if (data) {
        showToast.value = true
        flash.value = {
            message: 'Recruitment created successfully',
            status: 'success'
        }
        await refresh()
    }
}

const handleEditSuccess = async () => {
    closePopups()
    showToast.value = true
    flash.value = {
        message: 'Recruitment updated successfully',
        status: 'success'
    }
    await refresh()
}

const recruitmentsData = ref<any>({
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

const fetchRecruitments = async (page: number = 1, perPageCount: number = 10, search: string = '') => {
    try {
        pending.value = true
        const response = await allRecruitments(page, perPageCount, search)
        recruitmentsData.value = response.data || { data: [], current_page: 1, last_page: 1, total: 0, per_page: 10 }
        currentPage.value = recruitmentsData.value.current_page || 1
    } catch (error) {
        recruitmentsData.value = { data: [], current_page: 1, last_page: 1, total: 0, per_page: 10 }
    } finally {
        pending.value = false
    }
}

const refresh = async () => {
    await fetchRecruitments(currentPage.value, perPage.value, searchQuery.value)
}

const handlePageChange = async (page: number, rows: number = perPage.value) => {
    currentPage.value = page
    perPage.value = rows
    await fetchRecruitments(page, rows, searchQuery.value)
}

const handleSearch = async (query: string) => {
    searchQuery.value = query
    currentPage.value = 1
    await fetchRecruitments(1, perPage.value, query)
}

const handleSearchRemove = async () => {
    searchQuery.value = ''
    currentPage.value = 1
    await fetchRecruitments(1, perPage.value, '')
}

const handleDelete = async (data: any) => {
    try {
        const id = Array.isArray(data) ? data.map(item => item.id) : data.id
        if (Array.isArray(id)) {
            await Promise.all(id.map(recruitmentId => deleteRecruitment(recruitmentId)))
        } else {
            await deleteRecruitment(id)
        }
        showToast.value = true
        flash.value = {
            message: 'Recruitment deleted successfully',
            status: 'success'
        }
        await refresh()
    } catch (error: any) {
        showToast.value = true
        flash.value = {
            message: error?.response?.data?.message || 'Failed to delete recruitment',
            status: 'error'
        }
    }
}

onMounted(() => {
    fetchRecruitments()
})

useHead({
    title: 'Recruitment - Admin',
})
</script>
<template>
    <Toast v-if="showToast" closable :type="flash.status" :message="flash.message" @close="showToast = false" />
    <TableList header="Recruitment" :data="recruitmentsData" :columns="columns" list-name="Content List"
        list-url="/admin/recruitment" create-url="/admin/recruitment/create" edit-url="/admin/recruitment/edit"
        delete-url="/admin/recruitment/delete" :btn-show="false" :is-truncated="true" :is-create-popup="true"
        :is-edit-popup="true" @create-click="openCreatePopup" @edit-click="openEditPopup" @delete-click="handleDelete"
        @page="handlePageChange" @search="handleSearch" @search-remove="handleSearchRemove" :loading="pending"
        reload-data-prop="recruitmentsData">
    </TableList>

    <Popup :is-popup="isCreatePopupOpen" header="Create Recruitment" @close-popup="closePopups"
        css-wrapper="w-[60rem] max-h-[90vh] overflow-auto">
        <CreateForm @success="handleCreateSuccess" @cancel="closePopups" />
    </Popup>

    <Popup :is-popup="isEditPopupOpen" header="Edit Recruitment" @close-popup="closePopups"
        css-wrapper="w-[60rem] max-h-[90vh] overflow-auto">
        <EditForm :recruitment-data="selectedRecruitmentData" @success="handleEditSuccess" @cancel="closePopups" />
    </Popup>
</template>

<style scoped></style>
