<script setup lang="ts">
definePageMeta({
    layout: 'admin',
})

useHead({
    title: 'Certification - Admin',
})

import { ref, onMounted } from 'vue'
import TableList from '~/components/admin/TableList.vue'
import Popup from '~/components/admin/Popup.vue'
import Toast from '~/components/admin/Toast.vue'
import CreateForm from './create.vue'
import EditForm from './edit.vue'
import ShowView from './show.vue'
import { allCertifications, deleteCertification } from '~/composables/admin/certification'

interface FlashMessage {
    message: string
    status: string
}

interface PaginatedData {
    data: any[]
    current_page: number
    last_page: number
    total: number
    per_page: number
}

const columns = ref([
    { header: 'Banner', field: 'image', template: true },
    { header: 'Title', field: 'title', template: false },
    { header: 'Menu Section', field: 'menu_section', template: false },
    { header: 'Description', field: 'description', template: false },
    { header: 'Last Updated', field: 'updated_at', template: false, type: 'datetime' },
    { header: 'Action', field: 'actions', template: true }
])

const showToast = ref(false)
const flash = ref<FlashMessage>({ message: '', status: '' })

const isCreatePopupOpen = ref(false)
const isEditPopupOpen = ref(false)
const isShowPopupOpen = ref(false)
const selectedCertificationData = ref<any>(null)

const pending = ref(true)
const currentPage = ref(1)
const perPage = ref(10)
const searchQuery = ref('')
const certificationsData = ref<PaginatedData>({
    data: [],
    current_page: 1,
    last_page: 1,
    total: 0,
    per_page: 10
})

const openCreatePopup = () => {
    isCreatePopupOpen.value = true
}

const openEditPopup = (data: any) => {
    selectedCertificationData.value = data
    isEditPopupOpen.value = true
}

const openShowPopup = (data: any) => {
    selectedCertificationData.value = data
    isShowPopupOpen.value = true
}

const closePopups = () => {
    isCreatePopupOpen.value = false
    isEditPopupOpen.value = false
    isShowPopupOpen.value = false
    selectedCertificationData.value = null
}

const handleShowToEdit = (data: any) => {
    isShowPopupOpen.value = false
    openEditPopup(data)
}

const handleCreateSuccess = async (data: any) => {
    closePopups()
    if (data) {
        showToast.value = true
        flash.value = { message: 'Certification created successfully', status: 'success' }
        await refresh()
    }
}

const handleEditSuccess = async () => {
    closePopups()
    showToast.value = true
    flash.value = { message: 'Certification updated successfully', status: 'success' }
    await refresh()
}

const fetchCertifications = async (page = 1, perPageCount = 10, search = '') => {
    pending.value = true
    try {
        const response = await allCertifications(page, perPageCount, search)

        if (response?.data) {
            certificationsData.value = response.data
        } else {
            certificationsData.value = response || {
                data: [],
                current_page: 1,
                last_page: 1,
                total: 0,
                per_page: 10
            }
        }
        currentPage.value = certificationsData.value.current_page || 1
    } catch (error) {
        certificationsData.value = {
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

const refresh = async () => {
    await fetchCertifications(currentPage.value, perPage.value, searchQuery.value)
}

const handlePageChange = async (page: number, rows = perPage.value) => {
    currentPage.value = page
    perPage.value = rows
    await fetchCertifications(page, rows, searchQuery.value)
}

const handleSearch = async (query: string) => {
    searchQuery.value = query
    currentPage.value = 1
    await fetchCertifications(1, perPage.value, query)
}

const handleSearchRemove = async () => {
    searchQuery.value = ''
    currentPage.value = 1
    await fetchCertifications(1, perPage.value, '')
}

const handleDelete = async (data: any) => {
    try {
        const id = Array.isArray(data) ? data.map(item => item.id) : data.id

        if (Array.isArray(id)) {
            await Promise.all(id.map(certificationId => deleteCertification(certificationId)))
        } else {
            await deleteCertification(id)
        }

        showToast.value = true
        flash.value = { message: 'Certification deleted successfully', status: 'success' }
        await refresh()
    } catch (error: any) {
        showToast.value = true
        flash.value = {
            message: error?.response?.data?.message || 'Failed to delete certification',
            status: 'error'
        }
    }
}

onMounted(() => {
    fetchCertifications()
})
</script>

<template>
    <Toast
        v-if="showToast"
        closable
        :type="flash.status"
        :message="flash.message"
        @close="showToast = false"
    />

    <TableList
        header="Certification"
        :data="certificationsData"
        :columns="columns"
        list-name="Certification List"
        list-url="/admin/certification"
        create-url="/admin/certification/create"
        edit-url="/admin/certification/edit"
        delete-url="/admin/certification/delete"
        :btn-show="true"
        :is-truncated="true"
        :is-create-popup="true"
        :is-edit-popup="true"
        :loading="pending"
        reload-data-prop="certificationsData"
        @create-click="openCreatePopup"
        @edit-click="openEditPopup"
        @show-click="openShowPopup"
        @delete-click="handleDelete"
        @page="handlePageChange"
        @search="handleSearch"
        @search-remove="handleSearchRemove"
    />

    <Popup
        :is-popup="isCreatePopupOpen"
        header="Create Certification"
        css-wrapper="w-[60rem] max-h-[90vh] overflow-auto"
        @close-popup="closePopups"
    >
        <CreateForm @success="handleCreateSuccess" @cancel="closePopups" />
    </Popup>

    <Popup
        :is-popup="isEditPopupOpen"
        header="Edit Certification"
        css-wrapper="w-[60rem] max-h-[90vh] overflow-auto"
        @close-popup="closePopups"
    >
        <EditForm
            :certification-data="selectedCertificationData"
            @success="handleEditSuccess"
            @cancel="closePopups"
        />
    </Popup>

    <Popup
        :is-popup="isShowPopupOpen"
        header="Certification Details"
        css-wrapper="w-[60rem] max-h-[90vh] overflow-auto"
        @close-popup="closePopups"
    >
        <ShowView
            :certification-data="selectedCertificationData"
            @close="closePopups"
            @edit="handleShowToEdit"
        />
    </Popup>
</template>

<style scoped></style>
