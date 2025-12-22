<script setup lang="ts">
import PrimaryButton from '~/components/admin/PrimaryButton.vue'
import InputLabel from '~/components/admin/InputLabel.vue'
import { ref, reactive, watch } from 'vue'
import Editor from 'primevue/editor'
import SelectCountry from '~/components/SelectCountry.vue'
import { createCompany, updateCompany } from '~/composables/admin/company-api'

const emit = defineEmits(['success', 'cancel'])

const props = defineProps({
    flash: {
        type: Object,
        default: () => ({})
    },
    initialData: {
        type: Object,
        default: null
    },
    cssWrapper: {
        type: String,
        default: ''
    }
})

interface Country {
    value: string
    labelValue: string
    flag: {
        png: string
        svg: string
    }
}

interface CompanyFields {
    id?: string | number
    company_name?: string
    scheme?: string
    scope?: string
    certificatePage: number
    country_name?: Country[]
    address?: any
}

const loading = ref(false)

const formCompany = reactive<CompanyFields>({
    company_name: '',
    scheme: '',
    scope: '',
    certificatePage: 0,
    country_name: [] as {
        value: string
        labelValue: string
        flag: { png: string; svg: string }
    }[],
    address: [{ name: '' }]
})

const populateForm = () => {
    if (props.initialData) {
        formCompany.id = props.initialData.id
        formCompany.company_name = props.initialData.name
        formCompany.scheme = props.initialData.scheme
        formCompany.scope = props.initialData.scope
        formCompany.address = props.initialData.addresses && props.initialData.addresses.length > 0
            ? props.initialData.addresses.map((addr: any) => ({ name: addr.address }))
            : [{ name: '' }]

        if (props.initialData.country_name) {
            if (Array.isArray(props.initialData.country_name)) {
                formCompany.country_name = props.initialData.country_name
            } else {
                formCompany.country_name = [{
                    value: props.initialData.country_name,
                    labelValue: props.initialData.country_name,
                    flag: { png: props.initialData.country_flag || '', svg: '' }
                }]
            }
        }
    }
}

watch(() => props.initialData, () => {
    populateForm()
}, { deep: true, immediate: true })

const formErrorCompany = reactive({
    company_name: '',
    scheme: '',
    scope: '',
    address: [] as string[],
    country_name: ''
})

const updateSelectedCities = (cities: any) => {
    formCompany.country_name = cities
    clearValidation('country_name')
}

const clearValidation = (field: string, index: number | null = null) => {
    if (field === 'address' && index !== null) {
        if (Array.isArray(formErrorCompany.address)) {
            formErrorCompany.address[index] = ''
        }
    } else if (field === 'countryName') {
        formErrorCompany.country_name = ''
    } else {
        (formErrorCompany as any)[field] = ''
    }
}

const resetFormCompany = () => {
    formCompany.company_name = ''
    formCompany.scheme = ''
    formCompany.scope = ''
    formCompany.certificatePage = 0
    formCompany.country_name = []
    formCompany.country_name = []
    formCompany.address = []
    delete formCompany.id

    formErrorCompany.company_name = ''
    formErrorCompany.scheme = ''
    formErrorCompany.scope = ''
    formErrorCompany.address = []
    formErrorCompany.country_name = ''
}

const addAddress = () => {
    if (formCompany.address.length < 3) {
        formCompany.address.push({ name: '' })
    }
}

const deleteRow = (index: number) => {
    if (formCompany.address.length > 1) {
        formCompany.address.splice(index, 1)
    }
}

const submitFormCompany = async () => {
    try {
        loading.value = true

        formErrorCompany.company_name = ''
        formErrorCompany.scheme = ''
        formErrorCompany.scope = ''
        formErrorCompany.address = []
        formErrorCompany.country_name = ''

        const payload = {
            company_name: formCompany.company_name,
            scheme: formCompany.scheme,
            scope: formCompany.scope,
            certificatePage: 0,
            country_name: formCompany.country_name,
            address: formCompany.address
        }

        let response;
        if (props.initialData && props.initialData.id) {
            response = await updateCompany(props.initialData.id, payload)
        } else {
            response = await createCompany(payload)
        }

        loading.value = false
        resetFormCompany()
        emit('success', response)

    } catch (error: any) {
        loading.value = false

        if (error.response?.data?.errors) {
            const errors = error.response.data.errors
            const addressErrors: string[] = []

            for (const key in errors) {
                if (key.startsWith('address.')) {
                    const index = parseInt(key.match(/\d+/)?.[0] || '-1', 10)
                    if (index !== -1) {
                        addressErrors[index] = Array.isArray(errors[key]) ? errors[key][0] : errors[key]
                    }
                } else {
                    (formErrorCompany as any)[key] = Array.isArray(errors[key]) ? errors[key][0] : errors[key]
                }
            }

            if (addressErrors.length > 0) {
                formErrorCompany.address = addressErrors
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
    <form @submit.prevent="submitFormCompany">
        <div class="grid grid-cols-2 gap-8 max-sm:grid-cols-1 px-1" :class="cssWrapper">
            <InputLabel :error="formErrorCompany.company_name" label="Name" placeholder="Enter company name"
                v-model="formCompany.company_name" @input="clearValidation('company_name')" />
            <InputLabel :error="formErrorCompany.scheme" label="Scheme" placeholder="Enter scheme"
                v-model="formCompany.scheme" @input="clearValidation('scheme')" />

            <div class="col-span-2 flex flex-col gap-2">
                <label class="mb-0.5 font-medium">Scope</label>
                <Editor v-model="formCompany.scope" editorStyle="height: 150px" />
                <span v-if="formErrorCompany.scope" class="text-red-500 text-sm">{{ formErrorCompany.scope }}</span>
            </div>

            <div class="col-span-2 flex flex-col gap-0.5">
                <div v-for="(address, index) in formCompany.address" :key="index">
                    <div class="flex flex-row items-center gap-4">
                        <InputLabel :label="`Address ${index + 1}`" v-model="address.name" placeholder="Enter Address"
                            @input="clearValidation('address', index)" class="w-full" />
                        <div class="flex flex-row w-fit h-fit mt-7 gap-4">
                            <PrimaryButton type-btn="button"
                                v-if="index === formCompany.address.length - 1 && formCompany.address.length < 3"
                                @click="addAddress" label="+" is-icon="" />
                            <button v-if="formCompany.address.length > 1" @click.prevent="deleteRow(index)"
                                class="text-white bg-red-700 py-2 px-5 rounded">
                                -
                            </button>
                        </div>
                    </div>
                    <span v-if="formErrorCompany.address[index]" class="text-red-600 text-sm">
                        {{ formErrorCompany.address[index] }}
                    </span>
                </div>
                <span v-if="formErrorCompany.address && typeof formErrorCompany.address === 'string'"
                    class="text-red-600 text-sm">
                    {{ formErrorCompany.address }}
                </span>
            </div>

            <div class="col-span-2">
                <SelectCountry v-model:selectedCities="formCompany.country_name" :error="formErrorCompany.country_name"
                    @update:selectedCities="updateSelectedCities" class="w-fit" />
            </div>
        </div>

        <div class="px-2 mt-6 flex justify-end gap-2">
            <button type="button" @click="$emit('cancel')"
                class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">
                Cancel
            </button>
            <PrimaryButton type-btn="submit" :is-loading="loading" label="Save" is-icon="" />
        </div>
    </form>
</template>
