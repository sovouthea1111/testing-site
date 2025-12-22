<script setup lang="ts">
import { format } from 'date-fns'
import { Icon } from '@iconify/vue'
import { allCompanies } from '~/composables/admin/company-api';
import { createCertificate } from '~/composables/admin/cert-verification';
import type { CertificateForm } from '~/types/certificate'
import CreateCompanyForm from '~/components/admin/company/CompanyForm.vue'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '~/components/admin/dailog'
import Toast from '~/components/admin/Toast.vue'


const emit = defineEmits<{
    success: [data: any]
    cancel: []
}>()

const isLoading = ref(false)
const showChildDialog = ref(false)
const selectedCompany = ref<any[]>([])

const formCertificate = reactive<CertificateForm>({
    certificate_number: '',
    expire_date: null,
    registration_date: null,
})

const flash = reactive({
    message: '',
    status: '',
})

const showToast = ref(false)


const formErrors = reactive({
    certificate_number: '',
    company: '',
    expire_date: '',
    registration_date: '',
})

const { data: companiesData, pending, refresh } = useAsyncData(
    'cert-create-companies',
    async () => {
        const res = await allCompanies(1, 1000, '')
        return res.data?.data || res.data || []
    }
)

const companies = computed(() => {
    if (!companiesData.value || !Array.isArray(companiesData.value)) {
        return []
    }

    return companiesData.value.map((company: any) => ({
        value: company.id,
        companyName: company.name || company.company_name || 'Unknown Company',
        countryName: company.country_name || company.country || '',
        scheme: company.scheme || company.schemes || '',
        scope: company.scope || '',
    }))
})

const clearFormErrors = () => {
    formErrors.certificate_number = ''
    formErrors.company = ''
    formErrors.expire_date = ''
    formErrors.registration_date = ''
}

const resetForm = () => {
    formCertificate.certificate_number = ''
    formCertificate.expire_date = null
    formCertificate.registration_date = null
    selectedCompany.value = []
    clearFormErrors()
}
const openChildDialog = () => {
    showChildDialog.value = true
}

const closeChildDialog = () => {
    showChildDialog.value = false
}

const handleCreateCompanySuccess = async () => {
    closeChildDialog()
    flash.message = 'Company created successfully'
    flash.status = 'success'
    showToast.value = true
    setTimeout(() => {
        showToast.value = false
    }, 3000)
    await refresh()
}

const handleApiErrors = (error: any) => {
    if (error.response?.data?.errors) {
        const errors = error.response.data.errors

        if (errors.certificate_number) {
            formErrors.certificate_number = errors.certificate_number[0]
        }
        if (errors.company_id) {
            formErrors.company = errors.company_id[0]
        }
        if (errors.expiry_date) {
            formErrors.expire_date = errors.expiry_date[0]
        }
        if (errors.registration_date) {
            formErrors.registration_date = errors.registration_date[0]
        }
    }
}

const submitFormCertificate = async () => {
    clearFormErrors()
    isLoading.value = true

    try {
        const payload = {
            certificate_number: formCertificate.certificate_number,
            company_id: selectedCompany.value[0]?.value,
            expiry_date: formCertificate.expire_date
                ? format(new Date(formCertificate.expire_date), 'yyyy-MM-dd HH:mm:ss')
                : null,
            registration_date: formCertificate.registration_date
                ? format(new Date(formCertificate.registration_date), 'yyyy-MM-dd HH:mm:ss')
                : null,
        }

        const response = await createCertificate(payload)
        if (response) {
            emit('success', response)
            resetForm()
        }

    } catch (error: any) {
        handleApiErrors(error)
    } finally {
        isLoading.value = false
    }
}

const isFormValid = computed(() => {
    return (
        formCertificate.certificate_number.trim() !== '' &&
        selectedCompany.value.length > 0 &&
        (formCertificate.expire_date || formCertificate.registration_date)
    )
})
</script>

<template>
    <Toast v-if="showToast" :message="flash.message" :status="flash.status" :show="showToast"
        @close="showToast = false" />
    <form @submit.prevent="submitFormCertificate" class="space-y-6">
        <div class="px-2 mt-4 gap-4 w-full grid grid-cols-2 items-start">
            <div class="col-span-2">
                <label for="certificateNumber" class="text-black">Certificate Number</label>
                <InputText v-model="formCertificate.certificate_number" id="certificateNumber"
                    placeholder="Certificate Number"
                    class="w-full focus:ring-blue-500 focus:outline-blue-500 focus:border-blue-500" />
                <small v-if="formErrors.certificate_number" class="text-red-500">
                    {{ formErrors.certificate_number }}
                </small>
            </div>
            <div v-if="companies.length > 0" class="col-span-2">
                <div class="grid grid-cols-2 gap-8">
                    <div class="col-span-1">
                        <SelectCompany v-model="selectedCompany" :options="companies" />
                        <small v-if="formErrors.company" class="text-red-500">
                            {{ formErrors.company }}
                        </small>
                    </div>
                    <div class="col-span-1 mt-6">
                        <div class="flex justify-end">
                            <Button label="Add new company" class="bg-primary border-0" @click="openChildDialog" />
                        </div>
                    </div>
                </div>
            </div>
            <div v-else class="col-span-2">
                <Button label="Add new company" class="bg-primary border-0" @click="openChildDialog" />
            </div>

            <div v-if="!formCertificate.registration_date" class="col-span-2 md:col-span-1">
                <DateTime v-model="formCertificate.expire_date" label="Expire Date" :error="formErrors.expire_date" />
            </div>

            <div v-if="!formCertificate.expire_date" class="col-span-2 md:col-span-1">
                <DateTime v-model="formCertificate.registration_date" label="Registration Date"
                    :error="formErrors.registration_date" />
            </div>
        </div>

        <div class="px-2 mt-6 flex justify-end gap-2">
            <button v-if="selectedCompany.length > 0 || formCertificate.certificate_number" type="button"
                @click="resetForm"
                class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                :disabled="isLoading">
                Reset
            </button>

            <PrimaryButton :is-loading="isLoading" type-btn="submit" label="Save" is-icon="" :disabled="!isFormValid" />
        </div>

        <div v-if="pending" class="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center rounded-lg">
            <div class="text-center">
                <Icon icon="mdi:loading" class="w-8 h-8 animate-spin text-primary mx-auto" />
                <p class="mt-2 text-sm text-gray-600">Loading companies...</p>
            </div>
        </div>
    </form>
    <Dialog v-model:open="showChildDialog">
        <DialogContent class="sm:max-w-[60rem]">
            <DialogHeader>
                <DialogTitle>Create Company</DialogTitle>
            </DialogHeader>
            <CreateCompanyForm css-wrapper="max-h-[65vh] overflow-y-auto" :flash="flash" @success="handleCreateCompanySuccess" @cancel="closeChildDialog" />
        </DialogContent>
    </Dialog>
</template>

<style scoped>
/* Add any custom styles here if needed */
</style>