<script setup lang="ts">
definePageMeta({
    layout: 'admin',
})
import { ref, watch, onMounted } from 'vue'
import { updateUser } from '~/composables/admin/user-api'
import { allCompanies } from '~/composables/admin/company-api'
import { Icon } from '@iconify/vue'
import PrimaryButton from '~/components/admin/PrimaryButton.vue'
import InputLabel from '~/components/admin/InputLabel.vue'
import SelectLabel from '~/components/admin/SelectLabel.vue'
import UploadImage from '~/components/admin/UploadImage.vue'

const props = defineProps({
    userData: {
        type: Object,
        required: true
    }
})

const emit = defineEmits(['success', 'upload-start', 'upload-success', 'upload-cancel'])

const isLoading = ref(false)
const hideForm = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const formData = ref({
    id: '',
    name: '',
    email: '',
    role: '',
    company_id: null as any,
    image: undefined as string | object | undefined
})

const companiesList = ref<any[]>([])

const fetchCompanies = async () => {
    try {
        if (props.userData && props.userData.companies) {
            companiesList.value = props.userData.companies.map((c: any) => ({
                label: c.value,
                id: c.id
            }))
        } else {
            const response = await allCompanies(1, 1000)
            companiesList.value = response.data.data.map((c: any) => ({
                label: c.name,
                id: c.id
            }))
        }
    } catch (error) {
        console.error('Failed to fetch companies', error)
    }
}

const formErrors = ref({
    name: '',
    email: '',
    role: '',
    company_id: '',
    image: ''
})

const roleOptions = ref([
    { label: 'Admin Site', value: 'admin_site' },
    { label: 'Admin Certification', value: 'admin_certification' }
])

const clearValidation = (field: string) => {
    (formErrors.value as any)[field] = ''
}

const initFormData = async () => {
    if (companiesList.value.length === 0) {
        await fetchCompanies()
    }

    if (props.userData) {
        let companyValue = null
        if (props.userData.company_id) {
            companyValue = companiesList.value.find(c => c.id == props.userData.company_id)
        }

        let roleValue = props.userData.role || 'admin_site'
        let selectedRole = roleOptions.value.find(r => r.value === roleValue)

        formData.value = {
            id: props.userData.id || '',
            name: props.userData.name || '',
            email: props.userData.email || '',
            role: selectedRole || roleValue,
            company_id: companyValue,
            image: props.userData.image || undefined
        }
    }
}

watch(() => props.userData, () => {
    initFormData()
}, { immediate: true })

onMounted(() => {
    fetchCompanies()
})

const handleSubmit = async () => {
    try {
        isLoading.value = true
        errorMessage.value = ''
        successMessage.value = ''
        formErrors.value = {
            name: '',
            email: '',
            role: '',
            company_id: '',
            image: ''
        }

        if (!formData.value.name) {
            formErrors.value.name = 'Name is required'
            isLoading.value = false
            return
        }
        const submitData = {
            name: formData.value.name,
            role: typeof formData.value.role === 'object' ? (formData.value.role as any).value : formData.value.role,
            company_id: formData.value.company_id && typeof formData.value.company_id === 'object' 
                ? (formData.value.company_id as any).id 
                : formData.value.company_id,
            image: typeof formData.value.image === 'object' ? JSON.stringify(formData.value.image) : formData.value.image
        }

        await updateUser(formData.value.id, submitData)

        successMessage.value = 'User updated successfully!'
        emit('success')
    } catch (error: any) {
        console.error('Error updating user:', error)

        if (error.response?.data?.errors) {
            const errors = error.response.data.errors
            for (const key in errors) {
                (formErrors.value as any)[key] = Array.isArray(errors[key]) ? errors[key][0] : errors[key]
            }
        } else {
            errorMessage.value = error?.response?.data?.message || 'Failed to update user'
        }
    } finally {
        isLoading.value = false
    }
}
</script>

<template>
    <div class="w-full relative">
        <div v-if="successMessage" class="mb-6 p-4 bg-green-50 border border-green-100 rounded-xl flex items-start gap-3">
            <Icon icon="mdi:check-circle" class="text-green-600 mt-0.5" width="20" />
            <p class="text-green-800 text-sm font-medium">{{ successMessage }}</p>
        </div>

        <div v-if="errorMessage" class="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2">
            <Icon icon="mdi:alert-circle" class="text-red-600 mt-0.5" width="18" />
            <p class="text-red-800 text-sm font-medium">{{ errorMessage }}</p>
        </div>

        <div class="space-y-6">
            <form v-show="!hideForm" @submit.prevent="handleSubmit" class="space-y-6">
                <div class="px-2 grid grid-cols-1 md:grid-cols-2 gap-5">
                <InputLabel
                    label="Full Name"
                    type="text"
                    placeholder="Enter full name"
                    v-model="formData.name"
                    :error="formErrors.name"
                    @input="clearValidation('name')"
                    required
                />

                <InputLabel
                    label="Email Address (Cannot be changed)"
                    type="email"
                    placeholder="Email address"
                    :modelValue="formData.email"
                    disabled
                />

                <SelectLabel 
                    :error="formErrors.role" 
                    label="Role"
                    placeholder="Select Role" 
                    :options="roleOptions"
                    v-model="formData.role" 
                    @update:modelValue="clearValidation('role')"
                    required
                />

                <SelectLabel 
                    :error="formErrors.company_id" 
                    label="Company (Optional)"
                    placeholder="Select company" 
                    :options="companiesList"
                    v-model="formData.company_id" 
                    @update:modelValue="clearValidation('company_id')"
                />

                <div class="space-y-2">
                    <label class="block text-sm font-semibold text-gray-700">Profile Image</label>
                    <UploadImage
                        v-model="formData.image"
                        @file-selected="() => { hideForm = true; emit('upload-start') }"
                        @upload-success="() => { hideForm = false; emit('upload-success') }"
                        @upload-cancel="() => { hideForm = false; emit('upload-cancel') }"
                        @error="(msg: string) => { errorMessage = msg; hideForm = false }"
                    />
                </div>
            </div>
             <div class="flex justify-end mt-4 gap-2 pt-4">
                    <PrimaryButton :is-loading="isLoading" type-btn="submit" label="Save" />
                </div>
            </form>
        </div>
    </div>
</template>

<style scoped></style>
