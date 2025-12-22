<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import { updateCertificate } from '~/composables/admin/cert-verification'
import { allCompanies } from '~/composables/admin/company-api'
import PrimaryButton from '~/components/admin/PrimaryButton.vue'
import InputLabel from '~/components/admin/InputLabel.vue'
import DateTime from '~/components/admin/DateTime.vue'
import SelectCompany from '~/components/admin/SelectCompany.vue'
import { format } from 'date-fns'
import CreateCompanyForm from '~/components/admin/company/CompanyForm.vue'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '~/components/admin/dailog'
import Toast from '~/components/admin/Toast.vue'

interface CertificateField {
    certificate_number?: string;
    company?: any;
    expire_date?: any;
    registration_date?: any;
}

const props = defineProps({
    certificate: {
        type: Object,
        default: () => ({})
    },

    flash: {
        type: Object,
        default: () => ({})
    }
})

const emit = defineEmits(['success', 'cancel'])

const loading = ref(false)
const showChildDialog = ref(false)
const showToast = ref(false)

const flash = reactive({
    message: '',
    status: '',
})

const selectedCompany = ref<any[]>([])

const formCertificate = reactive<CertificateField>({
    certificate_number: '',
    company: null,
    expire_date: null,
    registration_date: null,
})

const formErrorCertificate = reactive({
    certificate_number: '',
    company: '',
    expire_date: '',
    registration_date: '',
})


const { data: companiesData, pending, refresh } = useAsyncData('cert-edit-companies', async () => {
    const res = await allCompanies(1, 1000, '');
    return res.data?.data || res.data || [];
})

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

watch(() => props.certificate, (newVal: any) => {
    if (newVal) {
        formCertificate.certificate_number = newVal.certificate_number

        if (newVal.company_name && companies.value.length) {
            const found = companies.value.find((c: any) => c.companyName === newVal.company_name)
            if (found) {
                selectedCompany.value = [found]
            }
        }

        formCertificate.expire_date = newVal.expiry_date && newVal.expiry_date !== 'N/A' ? new Date(newVal.expiry_date) : null
        formCertificate.registration_date = newVal.registration_date && newVal.registration_date !== 'N/A' ? new Date(newVal.registration_date) : null
    }
}, { immediate: true })

watch(companies, () => {
    if (props.certificate && props.certificate.company_name) {
        const found = companies.value.find((c: any) => c.companyName === props.certificate.company_name)
        if (found) {
            selectedCompany.value = [found]
        }
    }
})

const openPopup = () => {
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

const submitFormCertificate = async () => {
    loading.value = true
    try {
        const payload = {
            certificate_number: formCertificate.certificate_number,
            company_id: selectedCompany.value[0]?.value,
            expiry_date: formCertificate.expire_date ? format(new Date(formCertificate.expire_date), 'yyyy-MM-dd HH:mm:ss') : null,
            registration_date: formCertificate.registration_date ? format(new Date(formCertificate.registration_date), 'yyyy-MM-dd HH:mm:ss') : null,
        }
        const certId = (props.certificate as any)?.id;
        if (!certId) {
            return
        }

        const response = await updateCertificate(certId, payload)
        emit('success', response)

    } catch (error: any) {
        if (error.response && error.response.data && error.response.data.errors) {
            const errors = error.response.data.errors;
            if (errors.certificate_number) formErrorCertificate.certificate_number = errors.certificate_number[0];
            if (errors.company_id) formErrorCertificate.company = errors.company_id[0];
            if (errors.expiry_date) formErrorCertificate.expire_date = errors.expiry_date[0];
            if (errors.registration_date) formErrorCertificate.registration_date = errors.registration_date[0];
        }
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <Toast v-if="showToast" :message="flash.message" :status="flash.status" :show="showToast"
        @close="showToast = false" />
    <form @submit.prevent="submitFormCertificate">
        <div class="px-2 mt-4 gap-4 w-full grid grid-cols-2 items-start">
            <div class="col-span-2">
                <InputLabel :error="formErrorCertificate.certificate_number"
                    v-model="formCertificate.certificate_number" name="certificate-number" label="Certificate Number"
                    placeholder="Certificate Number" />
            </div>

            <div class="col-span-2">
                <div class="grid grid-cols-2 gap-8">
                    <div class="col-span-1">
                        <SelectCompany v-model="selectedCompany" :options="companies" />
                        <small v-if="formErrorCertificate.company" class="text-red-500">
                            {{ formErrorCertificate.company }}
                        </small>
                    </div>
                    <div class="col-span-1 mt-6">
                        <div class="flex justify-end">
                            <PrimaryButton type-btn="button" class="w-fit h-fit" is-icon="" :is-url="false"
                                label="Add new company" @click="openPopup" />
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="!formCertificate.registration_date" class="col-span-2 md:col-span-1">
                <DateTime :error="formErrorCertificate.expire_date" v-model="formCertificate.expire_date"
                    label="Expire Date" />
            </div>

            <div v-if="!formCertificate.expire_date" class="col-span-2 md:col-span-1">
                <DateTime :error="formErrorCertificate.registration_date" v-model="formCertificate.registration_date"
                    label="Registration Date" />
            </div>
        </div>
        <div class="px-2 mt-6 flex justify-end">
            <PrimaryButton :is-loading="loading" @click="submitFormCertificate" type-btn="button" label="Save"
                is-icon="" />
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

<style scoped></style>
