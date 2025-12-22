<script setup lang="ts">
definePageMeta({
    layout: 'admin',
})
import PrimaryButton from '~/components/admin/PrimaryButton.vue'
import InputLabel from '~/components/admin/InputLabel.vue'
import TextEditor from '~/components/admin/TextEditor.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import { ref, reactive, onMounted, watch } from 'vue'
import { createRecruitment } from '~/composables/admin/recruitment-api'
import { getServicesCategoryMenuSections } from '~/composables/admin/menu-section'
import { Select } from 'primevue'
import { Loader2 } from 'lucide-vue-next'

const emit = defineEmits(['success', 'cancel'])

interface PostField {
    title: string
    description: string
    heroId: number | null
}

interface MenuSectionOption {
    id: number
    label: string
}

const loading = ref(false)
const isLoadingOptions = ref(true)
const menuSectionOptions = ref<MenuSectionOption[]>([])
const selectedHeroOption = ref<MenuSectionOption | null>(null)

const DataPostForm = ref<PostField>({
    title: '',
    description: '',
    heroId: null
})

const message = reactive({
    title: '',
    description: '',
    heroId: ''
})

const clearValidation = (field: string) => {
    (message as any)[field] = ''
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

        const firstOption = menuSectionOptions.value[0]
        if (firstOption) {
            selectedHeroOption.value = firstOption
            DataPostForm.value.heroId = firstOption.id
        }
    } catch (error) {
        console.error('Failed to fetch menu sections:', error)
        menuSectionOptions.value = []
    } finally {
        isLoadingOptions.value = false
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
        heroId: menuSectionOptions.value[0]?.id ?? null
    }
    selectedHeroOption.value = menuSectionOptions.value[0] ?? null
    message.title = ''
    message.description = ''
    message.heroId = ''
}

const handleSave = async () => {
    loading.value = true
    message.title = ''
    message.description = ''
    message.heroId = ''

    try {
        const payload = {
            title: DataPostForm.value.title,
            description: DataPostForm.value.description,
            heroId: selectedHeroOption.value ? {
                id: selectedHeroOption.value.id,
                name: selectedHeroOption.value.label
            } : null
        }

        const response = await createRecruitment(payload)

        loading.value = false
        resetForm()
        emit('success', response)
    } catch (error: any) {
        loading.value = false

        if (error.response?.data?.errors) {
            const errors = error.response.data.errors
            message.title = errors?.title?.[0] || errors?.title || ''
            message.description = errors?.description?.[0] || errors?.description || ''
            message.heroId = errors?.heroId?.[0] || errors?.['heroId.id']?.[0] || errors?.heroId || ''
        }
    }
}

onMounted(() => {
    fetchMenuSections()
})
</script>

<template>
    <form @submit.prevent="handleSave">
        <div class="px-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="col-span-2">
                <InputLabel label="Title" type="text" placeholder="Enter Title" v-model="DataPostForm.title"
                    @input="clearValidation('title')" />
                <span class="text-red-500 text-sm">{{ message?.title }}</span>
            </div>

            <div class="col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                    Select Hero Section <span class="text-red-500">*</span>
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
                        Description <span class="text-red-500">*</span>
                    </label>
                    <TextEditor v-model="DataPostForm.description"
                        placeholder="Start typing your description here..." />
                    <span class="text-red-500 text-sm">{{ message?.description }}</span>
                </div>
            </div>
        </div>

        <div class="flex justify-end mt-4 gap-2">
            <button type="button" @click="$emit('cancel')"
                class="px-6 py-2 border border-surface-300 text-surface-700 rounded-lg hover:bg-surface-50 transition">
                Cancel
            </button>
            <PrimaryButton :is-loading="loading" type-btn="submit" label="Save" />
        </div>
    </form>
</template>

<style scoped></style>
