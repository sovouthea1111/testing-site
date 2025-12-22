<script setup lang="ts">
definePageMeta({
    layout: 'admin',
})
import PrimaryButton from '~/components/admin/PrimaryButton.vue'
import InputLabel from '~/components/admin/InputLabel.vue'
import SelectLabel from '~/components/admin/SelectLabel.vue'
import UploadImage from '~/components/admin/UploadImage.vue'
import { ref, reactive, onMounted } from 'vue'
import { createUser } from '~/composables/admin/user-api'
import { allCompanies } from '~/composables/admin/company-api'

const emit = defineEmits(['success', 'upload-start', 'upload-success', 'upload-cancel'])

interface UserFields {
    name: string
    email: string
    password: string
    password_confirmation: string
    role: any
    company_id: any
    image: string | object | undefined
}

const loading = ref(false)
const hideForm = ref(false)
const companiesList = ref<any[]>([])

const roleOptions = [
    { label: 'Admin Site', value: 'admin_site' },
    { label: 'Admin Certification', value: 'admin_certification' }
]

const fetchCompanies = async () => {
    try {
        const response = await allCompanies(1, 1000)
        companiesList.value = response.data.data.map((c: any) => ({
            label: c.name,
            id: c.id
        }))
    } catch (error) {
        console.error('Failed to fetch companies', error)
    }
}

onMounted(() => {
    fetchCompanies()
})

const formUser = reactive<UserFields>({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: { label: 'Admin Site', value: 'admin_site' },
    company_id: null,
    image: undefined
})

const formErrorUser = reactive({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: '',
    company_id: '',
    image: ''
})

const clearValidation = (field: string) => {
    (formErrorUser as any)[field] = ''
}

const resetFormUser = () => {
    formUser.name = ''
    formUser.email = ''
    formUser.password = ''
    formUser.password_confirmation = ''
    formUser.role = { label: 'Admin Site', value: 'admin_site' }
    formUser.company_id = null
    formUser.image = undefined

    formErrorUser.name = ''
    formErrorUser.email = ''
    formErrorUser.password = ''
    formErrorUser.password_confirmation = ''
    formErrorUser.role = ''
    formErrorUser.company_id = ''
    formErrorUser.image = ''
}

const submitFormUser = async () => {
    try {
        loading.value = true
        formErrorUser.name = ''
        formErrorUser.email = ''
        formErrorUser.password = ''
        formErrorUser.password_confirmation = ''
        formErrorUser.role = ''
        formErrorUser.company_id = ''
        formErrorUser.image = ''

        if (formUser.password !== formUser.password_confirmation) {
            formErrorUser.password_confirmation = 'Password confirmation does not match'
            loading.value = false
            return
        }

        const formData = new FormData()
        formData.append('name', formUser.name)
        formData.append('email', formUser.email)
        formData.append('password', formUser.password)
        formData.append('password_confirmation', formUser.password_confirmation)
        
        const roleValue = typeof formUser.role === 'object' ? formUser.role.value : formUser.role
        formData.append('role', roleValue)
        
        if (formUser.company_id) {
            const companyId = typeof formUser.company_id === 'object' ? formUser.company_id.id : formUser.company_id
            formData.append('company_id', companyId)
        }
        if (formUser.image) {
            formData.append('image', typeof formUser.image === 'object' ? JSON.stringify(formUser.image) : formUser.image)
        }

        const response = await createUser(formData)

        loading.value = false
        resetFormUser()
        emit('success', response)

    } catch (error: any) {
        loading.value = false

        if (error.response?.data?.errors) {
            const errors = error.response.data.errors

            for (const key in errors) {
                (formErrorUser as any)[key] = Array.isArray(errors[key]) ? errors[key][0] : errors[key]
            }
        } else if (error.response?.data?.message) {
            console.error('API Error:', error.response.data.message)
        } else {
            console.error('Submission error:', error)
        }
    }
}
</script>

<template>
    <div class="relative">
    <form v-show="!hideForm" @submit.prevent="submitFormUser">
        <div class="px-2 grid grid-cols-1 md:grid-cols-2 gap-5">
            <InputLabel 
                :error="formErrorUser.name" 
                label="Full Name" 
                placeholder="Enter full name"
                v-model="formUser.name" 
                @input="clearValidation('name')" 
                required 
            />

            <InputLabel 
                :error="formErrorUser.email" 
                label="Email Address" 
                placeholder="Enter email address"
                v-model="formUser.email" 
                type="email" 
                @input="clearValidation('email')" 
                required 
            />

            <InputLabel 
                :error="formErrorUser.password" 
                label="Password" 
                placeholder="Enter password"
                v-model="formUser.password" 
                type="password" 
                @input="clearValidation('password')" 
                required 
            />

            <InputLabel 
                :error="formErrorUser.password_confirmation" 
                label="Confirm Password"
                placeholder="Confirm password" 
                v-model="formUser.password_confirmation" 
                type="password"
                @input="clearValidation('password_confirmation')" 
                required 
            />

            <SelectLabel 
                :error="formErrorUser.role" 
                label="Role"
                placeholder="Select Role" 
                :options="roleOptions"
                v-model="formUser.role" 
                @update:modelValue="clearValidation('role')"
                required
            />

            <SelectLabel 
                :error="formErrorUser.company_id" 
                label="Company (Optional)"
                placeholder="Select company" 
                :options="companiesList"
                v-model="formUser.company_id" 
                @update:modelValue="clearValidation('company_id')"
            />
        </div>

        <div class="px-2 mt-5">
            <label class="block text-sm font-medium text-gray-700 mb-2">
                Profile Image
            </label>
            <UploadImage
                v-model="formUser.image"
                @file-selected="() => { hideForm = true; emit('upload-start') }"
                @upload-success="() => { hideForm = false; emit('upload-success') }"
                @upload-cancel="() => { hideForm = false; emit('upload-cancel') }"
            />
            <span v-if="formErrorUser.image" class="text-red-600 text-sm mt-1 block">
                {{ formErrorUser.image }}
            </span>
        </div>

        <div class="px-2 mt-6 flex justify-end gap-2">
            <PrimaryButton type-btn="submit" :is-loading="loading" label="Create User" :is-icon="undefined" :icon-next="true" />
        </div>
    </form>
    <div v-if="hideForm" class="absolute inset-0 bg-black/20 pointer-events-none"></div>
    </div>
</template>

<style scoped></style>
