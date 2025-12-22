<script setup lang="ts">
definePageMeta({
    layout: 'admin',
})

import { ref, watch, onMounted } from 'vue'
import PrimaryButton from '~/components/admin/PrimaryButton.vue'
import InputLabel from '~/components/admin/InputLabel.vue'
import TextEditor from '~/components/admin/TextEditor.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import { updateCertification, getCertification } from '~/composables/admin/certification'
import { getCertificateCategoryMenuSections } from '~/composables/admin/menu-section'
import { Select } from 'primevue'
import { Loader2 } from 'lucide-vue-next'

const props = defineProps({
    certificationData: {
        type: Object,
        required: true
    }
})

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

const isLoading = ref(false)
const isDataLoading = ref(false)
const isLoadingOptions = ref(true)

const menuSectionOptions = ref<MenuSectionOption[]>([])
const selectedMenuSection = ref<MenuSectionOption | null>(null)
const certificationDataForMatching = ref<any>(null)

const formData = ref<CertificationField>({
    title: '',
    description: '',
    urlSection: '',
    menuSection: null
})

const validationMessage = ref<ValidationMessage>({
    title: '',
    description: '',
    urlSection: '',
    menuSection: ''
})

const clearValidation = (field: keyof ValidationMessage) => {
    validationMessage.value[field] = ''
}

const resetValidationMessages = () => {
    validationMessage.value = {
        title: '',
        description: '',
        urlSection: '',
        menuSection: ''
    }
}

const resetForm = () => {
    formData.value = {
        title: '',
        description: '',
        urlSection: '',
        menuSection: null
    }
    selectedMenuSection.value = null
    resetValidationMessages()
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
    } catch (error) {
        menuSectionOptions.value = []
    } finally {
        isLoadingOptions.value = false
    }
}

const matchMenuSection = () => {
    if (!certificationDataForMatching.value || menuSectionOptions.value.length === 0) {
        return
    }

    const certification = certificationDataForMatching.value

    if (certification.hero_id) {
        const heroId = Number(certification.hero_id)
        const matchingOption = menuSectionOptions.value.find(opt => opt.id === heroId)
        if (matchingOption) {
            selectedMenuSection.value = matchingOption
            formData.value.menuSection = heroId
            return
        }
    }

    if (certification.menu_section?.id) {
        const sectionId = Number(certification.menu_section.id)
        const matchingOption = menuSectionOptions.value.find(opt => opt.id === sectionId)
        if (matchingOption) {
            selectedMenuSection.value = matchingOption
            formData.value.menuSection = sectionId
            return
        }
    }

    let sectionTitle: string | null = null
    if (certification.menu_section?.title) {
        sectionTitle = certification.menu_section.title
    } else if (typeof certification.menu_section === 'string') {
        sectionTitle = certification.menu_section
    } else if (typeof props.certificationData.menu_section === 'string') {
        sectionTitle = props.certificationData.menu_section
    }

    if (sectionTitle) {
        const matchingOption = menuSectionOptions.value.find(
            opt => opt.label.toLowerCase() === sectionTitle!.toLowerCase()
        )
        if (matchingOption) {
            selectedMenuSection.value = matchingOption
            formData.value.menuSection = matchingOption.id
        }
    }
}

const initFormData = async () => {
    if (!props.certificationData) return

    isDataLoading.value = true
    try {
        const response = await getCertification(props.certificationData.id)
        const certification = response.data || response

        formData.value = {
            title: certification.title || props.certificationData.title || '',
            description: certification.description || props.certificationData.description || '',
            urlSection: certification.url_section || props.certificationData.url_section || '',
            menuSection: null
        }

        certificationDataForMatching.value = certification
        matchMenuSection()
    } catch (error) {
        formData.value = {
            title: props.certificationData.title || '',
            description: props.certificationData.description || '',
            urlSection: props.certificationData.url_section || '',
            menuSection: null
        }
    } finally {
        isDataLoading.value = false
    }
}

const handleSave = async () => {
    isLoading.value = true
    resetValidationMessages()

    try {
        const payload = {
            title: formData.value.title,
            description: formData.value.description,
            urlSection: formData.value.urlSection,
            menuSection: selectedMenuSection.value
                ? { id: selectedMenuSection.value.id, name: selectedMenuSection.value.label }
                : null
        }

        await updateCertification(props.certificationData.id, payload)
        resetForm()
        emit('success')
    } catch (error: any) {
        if (error.response?.data?.errors) {
            const errors = error.response.data.errors
            validationMessage.value.title = errors?.title?.[0] || errors?.title || ''
            validationMessage.value.description = errors?.description?.[0] || errors?.description || ''
            validationMessage.value.urlSection = errors?.urlSection?.[0] || errors?.urlSection || ''
            validationMessage.value.menuSection = errors?.menuSection?.[0] || errors?.['menuSection.id']?.[0] || errors?.menuSection || ''
        }
    } finally {
        isLoading.value = false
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

watch(() => props.certificationData, async () => {
    if (menuSectionOptions.value.length > 0) {
        await initFormData()
    }
}, { immediate: false })

onMounted(async () => {
    await fetchMenuSections()
    await initFormData()
})
</script>

<template>
    <form @submit.prevent="handleSave">
        <div v-if="isDataLoading" class="flex items-center justify-center py-8">
            <div class="flex flex-col items-center gap-4">
                <Loader2 class="animate-spin h-8 w-8 text-primary-500" />
                <Paragraph is-small class="text-surface-600 dark:text-surface-400">
                    Loading certification data...
                </Paragraph>
            </div>
        </div>

        <template v-else>
            <div class="px-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="col-span-2 md:col-span-1">
                    <InputLabel
                        label="Title"
                        type="text"
                        placeholder="Enter Title"
                        v-model="formData.title"
                        @input="clearValidation('title')"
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
                        Select Menu Section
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
                            Description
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
                    :disabled="isLoading"
                    class="px-6 py-2 border border-surface-300 text-surface-700 rounded-lg hover:bg-surface-50 transition"
                >
                    Cancel
                </button>
                <PrimaryButton :is-loading="isLoading" type-btn="submit" label="Save" />
            </div>
        </template>
    </form>
</template>

<style scoped></style>
