<script setup lang="ts">
definePageMeta({
    layout: 'admin',
})

import { ref, reactive, watch, onMounted } from 'vue'
import PrimaryButton from '~/components/admin/PrimaryButton.vue'
import InputLabel from '~/components/admin/InputLabel.vue'
import TextEditor from '~/components/admin/TextEditor.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import { createCertification } from '~/composables/admin/certification'
import { getCertificateCategoryMenuSections } from '~/composables/admin/menu-section'
import { Select } from 'primevue'
import { Loader2 } from 'lucide-vue-next'

const emit = defineEmits(['success', 'cancel'])

interface MenuSectionOption {
    id: number
    label: string
}

interface CertificationField {
    title: string
    description: string
    urlSection: string
    menuSection: number | null
}

interface ValidationMessage {
    title: string
    description: string
    urlSection: string
    menuSection: string
}

const loading = ref(false)
const isLoadingOptions = ref(true)
const menuSectionOptions = ref<MenuSectionOption[]>([])
const selectedMenuSection = ref<MenuSectionOption | null>(null)

const formData = ref<CertificationField>({
    title: '',
    description: '',
    urlSection: '',
    menuSection: null
})

const validationMessage = reactive<ValidationMessage>({
    title: '',
    description: '',
    urlSection: '',
    menuSection: ''
})

const clearValidation = (field: keyof ValidationMessage) => {
    validationMessage[field] = ''
}

const resetForm = () => {
    formData.value = {
        title: '',
        description: '',
        urlSection: '',
        menuSection: menuSectionOptions.value[0]?.id ?? null
    }
    selectedMenuSection.value = menuSectionOptions.value[0] ?? null
    Object.keys(validationMessage).forEach(key => {
        validationMessage[key as keyof ValidationMessage] = ''
    })
}

const generateUrlSection = () => {
    if (formData.value.title) {
        formData.value.urlSection = formData.value.title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim()
    }
}

const fetchMenuSections = async () => {
    isLoadingOptions.value = true
    try {
        const response = await getCertificateCategoryMenuSections()
        let sections: any[] = []

        if (response?.data && Array.isArray(response.data)) {
            sections = response.data
        } else if (Array.isArray(response)) {
            sections = response
        }

        menuSectionOptions.value = sections.map((section: any) => ({
            id: section.id,
            label: section.title || section.label || section.name
        }))

        const firstOption = menuSectionOptions.value[0]
        if (firstOption) {
            selectedMenuSection.value = firstOption
            formData.value.menuSection = firstOption.id
        }
    } catch (error) {
        menuSectionOptions.value = []
    } finally {
        isLoadingOptions.value = false
    }
}

const handleSave = async () => {
    loading.value = true
    Object.keys(validationMessage).forEach(key => {
        validationMessage[key as keyof ValidationMessage] = ''
    })

    try {
        const payload = {
            title: formData.value.title,
            description: formData.value.description,
            urlSection: formData.value.urlSection,
            menuSection: selectedMenuSection.value
                ? { id: selectedMenuSection.value.id, name: selectedMenuSection.value.label }
                : null
        }

        const response = await createCertification(payload)
        resetForm()
        emit('success', response)
    } catch (error: any) {
        if (error.response?.data?.errors) {
            const errors = error.response.data.errors
            validationMessage.title = errors?.title?.[0] || errors?.title || ''
            validationMessage.description = errors?.description?.[0] || errors?.description || ''
            validationMessage.urlSection = errors?.urlSection?.[0] || errors?.urlSection || ''
            validationMessage.menuSection = errors?.menuSection?.[0] || errors?.['menuSection.id']?.[0] || errors?.menuSection || ''
        }
    } finally {
        loading.value = false
    }
}

watch(selectedMenuSection, (newVal) => {
    if (newVal) {
        formData.value.menuSection = newVal.id
        clearValidation('menuSection')
    } else {
        formData.value.menuSection = null
    }
})

onMounted(() => {
    fetchMenuSections()
})
</script>

<template>
    <form @submit.prevent="handleSave">
        <div class="px-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="col-span-2 md:col-span-1">
                <InputLabel
                    label="Title"
                    type="text"
                    placeholder="Enter Title"
                    v-model="formData.title"
                    @input="clearValidation('title')"
                    @blur="generateUrlSection"
                />
                <span class="text-red-500 text-sm">{{ validationMessage.title }}</span>
            </div>

            <div class="col-span-2 md:col-span-1">
                <InputLabel
                    label="URL Section"
                    type="text"
                    placeholder="Enter URL Section"
                    v-model="formData.urlSection"
                    @input="clearValidation('urlSection')"
                />
                <span class="text-red-500 text-sm">{{ validationMessage.urlSection }}</span>
            </div>

            <div class="col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                    Select Menu Section <span class="text-red-500">*</span>
                </label>
                <div v-if="isLoadingOptions" class="flex items-center gap-2 text-surface-500">
                    <Loader2 class="animate-spin h-5 w-5" />
                    <Paragraph is-small>Loading menu sections...</Paragraph>
                </div>
                <Select
                    v-else
                    v-model="selectedMenuSection"
                    :options="menuSectionOptions"
                    optionLabel="label"
                    placeholder="Select a menu section"
                    class="w-full"
                    filter
                />
                <span v-if="validationMessage.menuSection" class="text-red-500 text-sm">
                    {{ validationMessage.menuSection }}
                </span>
            </div>

            <div class="col-span-2">
                <div class="card">
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        Description <span class="text-red-500">*</span>
                    </label>
                    <TextEditor
                        v-model="formData.description"
                        placeholder="Start typing your description here..."
                    />
                    <span class="text-red-500 text-sm">{{ validationMessage.description }}</span>
                </div>
            </div>
        </div>

        <div class="flex justify-end mt-4 gap-2">
            <button
                type="button"
                @click="$emit('cancel')"
                class="px-6 py-2 border border-surface-300 text-surface-700 rounded-lg hover:bg-surface-50 transition"
            >
                Cancel
            </button>
            <PrimaryButton :is-loading="loading" type-btn="submit" label="Save" />
        </div>
    </form>
</template>

<style scoped></style>
