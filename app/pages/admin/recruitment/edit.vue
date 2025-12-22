<script setup lang="ts">
definePageMeta({
    layout: 'admin',
})
import { ref, watch, onMounted } from 'vue'
import { updateRecruitment, getRecruitment } from '~/composables/admin/recruitment-api'
import { getServicesCategoryMenuSections } from '~/composables/admin/menu-section'
import PrimaryButton from '~/components/admin/PrimaryButton.vue'
import InputLabel from '~/components/admin/InputLabel.vue'
import TextEditor from '~/components/admin/TextEditor.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import { Select } from 'primevue'
import { Loader2 } from 'lucide-vue-next'

const props = defineProps({
    recruitmentData: {
        type: Object,
        required: true
    }
})

const emit = defineEmits(['success', 'cancel'])

interface MenuSectionOption {
    id: number
    label: string
}

interface PostField {
    title: string
    description: string
    heroId: number | null
}

const isLoading = ref(false)
const isDataLoading = ref(false)
const isLoadingOptions = ref(true)
const menuSectionOptions = ref<MenuSectionOption[]>([])
const selectedHeroOption = ref<MenuSectionOption | null>(null)

const DataPostForm = ref<PostField>({
    title: '',
    description: '',
    heroId: null
})

const message = ref({
    title: '',
    description: '',
    heroId: ''
})

const clearValidation = (field: string) => {
    (message.value as any)[field] = ''
}

const fetchMenuSections = async () => {
    isLoadingOptions.value = true
    try {
        const response = await getServicesCategoryMenuSections()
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

const initFormData = async () => {
    if (props.recruitmentData) {
        isDataLoading.value = true
        try {
            const response = await getRecruitment(props.recruitmentData.id)
            const recruitment = response.data || response

            DataPostForm.value = {
                title: recruitment.title || props.recruitmentData.title || '',
                description: recruitment.description || props.recruitmentData.description || '',
                heroId: null
            }

            if (recruitment.heroId) {
                let heroId: number | null = null
                
                if (typeof recruitment.heroId === 'object' && recruitment.heroId.id) {
                    heroId = recruitment.heroId.id
                } else if (typeof recruitment.heroId === 'number') {
                    heroId = recruitment.heroId
                }

                if (heroId && menuSectionOptions.value.length > 0) {
                    const matchingOption = menuSectionOptions.value.find(opt => opt.id === heroId)
                    if (matchingOption) {
                        selectedHeroOption.value = matchingOption
                        DataPostForm.value.heroId = heroId
                    }
                }
            }
        } catch (error) {
            DataPostForm.value = {
                title: props.recruitmentData.title || '',
                description: props.recruitmentData.description || '',
                heroId: null
            }
        } finally {
            isDataLoading.value = false
        }
    }
}

watch(selectedHeroOption, (newVal) => {
    if (newVal) {
        DataPostForm.value.heroId = newVal.id
        clearValidation('heroId')
    } else {
        DataPostForm.value.heroId = null
    }
})

const resetForm = () => {
    DataPostForm.value = {
        title: '',
        description: '',
        heroId: null
    }
    selectedHeroOption.value = null
    message.value = {
        title: '',
        description: '',
        heroId: ''
    }
}

const handleSave = async () => {
    isLoading.value = true
    message.value = {
        title: '',
        description: '',
        heroId: ''
    }

    try {
        const payload = {
            title: DataPostForm.value.title,
            description: DataPostForm.value.description,
            heroId: selectedHeroOption.value ? {
                id: selectedHeroOption.value.id,
                name: selectedHeroOption.value.label
            } : null
        }

        await updateRecruitment(props.recruitmentData.id, payload)

        isLoading.value = false
        resetForm()
        emit('success')
    } catch (error: any) {
        isLoading.value = false

        if (error.response?.data?.errors) {
            const errors = error.response.data.errors
            message.value.title = errors?.title?.[0] || errors?.title || ''
            message.value.description = errors?.description?.[0] || errors?.description || ''
            message.value.heroId = errors?.heroId?.[0] || errors?.['heroId.id']?.[0] || errors?.heroId || ''
        }
    }
}

watch(() => props.recruitmentData, async () => {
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
                <Paragraph is-small class="text-surface-600 dark:text-surface-400">Loading recruitment data...</Paragraph>
            </div>
        </div>

        <template v-else>
            <div class="px-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="col-span-2">
                    <InputLabel label="Title" type="text" placeholder="Enter Title" v-model="DataPostForm.title"
                        @input="clearValidation('title')" />
                    <span class="text-red-500 text-sm">{{ message?.title }}</span>
                </div>

                <div class="col-span-2">
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        Select Hero Section
                    </label>
                    <div v-if="isLoadingOptions" class="flex items-center gap-2 text-surface-500">
                        <Loader2 class="animate-spin h-5 w-5" />
                        <Paragraph is-small>Loading hero sections...</Paragraph>
                    </div>
                    <Select 
                        v-else
                        v-model="selectedHeroOption" 
                        :options="menuSectionOptions" 
                        optionLabel="label"
                        placeholder="Select a hero section" 
                        class="w-full"
                        filter
                    />
                    <span v-if="message.heroId" class="text-red-500 text-sm">{{ message.heroId }}</span>
                </div>

                <div class="col-span-2">
                    <div class="card">
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            Description
                        </label>
                        <TextEditor v-model="DataPostForm.description"
                            placeholder="Start typing your description here..." />
                        <span class="text-red-500 text-sm">{{ message?.description }}</span>
                    </div>
                </div>
            </div>

            <div class="flex justify-end mt-4 gap-2">
                <button type="button" @click="$emit('cancel')" :disabled="isLoading"
                    class="px-6 py-2 border border-surface-300 text-surface-700 rounded-lg hover:bg-surface-50 transition">
                    Cancel
                </button>
                <PrimaryButton :is-loading="isLoading" type-btn="submit" label="Save" />
            </div>
        </template>
    </form>
</template>

<style scoped></style>
