<script setup lang="ts">
definePageMeta({
    layout: 'admin',
})

import { ref, onMounted } from 'vue'
import PrimaryButton from '~/components/admin/PrimaryButton.vue'
import Heading2 from '~/components/typography/Heading2.vue'
import Heading4 from '~/components/typography/Heading4.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import { getCertification } from '~/composables/admin/certification'
import { Loader2, AlertTriangle, Tag } from 'lucide-vue-next'

const props = defineProps({
    certificationData: {
        type: Object,
        required: true
    }
})

const emit = defineEmits(['close', 'edit'])

interface MenuSection {
    id: number
    title: string
}

interface CertificationDetail {
    id: number
    title: string
    description: string
    url_section: string
    menu_section: MenuSection | string | null
    created_at: string
    updated_at: string
}

const isLoading = ref(true)
const error = ref<string | null>(null)
const certification = ref<CertificationDetail | null>(null)

const formatDate = (dateString: string): string => {
    if (!dateString) return 'N/A'

    try {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    } catch {
        return dateString
    }
}

const getMenuSectionLabel = (menuSection: MenuSection | string | null): string => {
    if (!menuSection) return ''
    return typeof menuSection === 'object' ? menuSection.title : menuSection
}

const fetchCertificationData = async () => {
    isLoading.value = true
    error.value = null

    try {
        const response = await getCertification(props.certificationData.id)
        certification.value = response.data || response
    } catch (err: any) {
        error.value = 'Failed to load certification data'
        certification.value = {
            id: props.certificationData.id,
            title: props.certificationData.title || '',
            description: props.certificationData.description || '',
            url_section: props.certificationData.url_section || '',
            menu_section: props.certificationData.menu_section || null,
            created_at: props.certificationData.created_at || '',
            updated_at: props.certificationData.updated_at || ''
        }
    } finally {
        isLoading.value = false
    }
}

onMounted(() => {
    fetchCertificationData()
})
</script>

<template>
    <div class="certification-detail">
        <div v-if="isLoading" class="flex items-center justify-center py-16">
            <div class="flex flex-col items-center gap-3">
                <Loader2 class="animate-spin h-8 w-8 text-primary-500" />
                <Paragraph is-small class="text-surface-500">Loading...</Paragraph>
            </div>
        </div>

        <div v-else-if="error && !certification" class="text-center py-16">
            <div class="inline-flex flex-col items-center gap-4">
                <div class="w-14 h-14 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                    <AlertTriangle class="w-7 h-7 text-red-500" />
                </div>
                <div>
                    <Paragraph class="text-surface-700 dark:text-surface-300 mb-1">
                        {{ error }}
                    </Paragraph>
                    <button
                        @click="fetchCertificationData"
                        class="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        </div>

        <div v-else-if="certification" class="space-y-5">
            <div class="border-b border-surface-200 dark:border-surface-700 pb-4">
                <Heading2 class="mb-2">{{ certification.title }}</Heading2>
                <span
                    v-if="certification.menu_section"
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 text-sm font-medium"
                >
                    <Tag class="w-3.5 h-3.5" />
                    {{ getMenuSectionLabel(certification.menu_section) }}
                </span>
            </div>

            <div class="grid grid-cols-2 gap-3">
                <div class="bg-surface-50 dark:bg-surface-800/50 rounded-lg px-4 py-3">
                    <Paragraph :is-x-s="true" class="text-surface-500 dark:text-surface-400 mb-1">
                        URL Section
                    </Paragraph>
                    <Paragraph is-small class="font-mono text-surface-800 dark:text-surface-200 truncate">
                        {{ certification.url_section || '—' }}
                    </Paragraph>
                </div>

                <div class="bg-surface-50 dark:bg-surface-800/50 rounded-lg px-4 py-3">
                    <Paragraph :is-x-s="true" class="text-surface-500 dark:text-surface-400 mb-1">
                        ID
                    </Paragraph>
                    <Paragraph is-small class="font-mono text-surface-800 dark:text-surface-200">
                        #{{ certification.id }}
                    </Paragraph>
                </div>

                <div class="bg-surface-50 dark:bg-surface-800/50 rounded-lg px-4 py-3">
                    <Paragraph :is-x-s="true" class="text-surface-500 dark:text-surface-400 mb-1">
                        Created
                    </Paragraph>
                    <Paragraph is-small class="text-surface-800 dark:text-surface-200">
                        {{ formatDate(certification.created_at) }}
                    </Paragraph>
                </div>

                <div class="bg-surface-50 dark:bg-surface-800/50 rounded-lg px-4 py-3">
                    <Paragraph :is-x-s="true" class="text-surface-500 dark:text-surface-400 mb-1">
                        Updated
                    </Paragraph>
                    <Paragraph is-small class="text-surface-800 dark:text-surface-200">
                        {{ formatDate(certification.updated_at) }}
                    </Paragraph>
                </div>
            </div>

            <div>
                <Heading4 class="text-surface-700 dark:text-surface-300 mb-2">
                    Description
                </Heading4>
                <div
                    v-if="certification.description"
                    class="description-content bg-surface-50 dark:bg-surface-800/50 p-4 rounded-lg text-sm text-surface-700 dark:text-surface-300 max-h-fit overflow-y-auto"
                    v-html="certification.description"
                />
                <Paragraph v-else is-small class="text-surface-400 italic">
                    No description provided
                </Paragraph>
            </div>

            <div class="flex justify-end gap-2 pt-4 border-t border-surface-200 dark:border-surface-700">
                <button
                    type="button"
                    @click="$emit('close')"
                    class="px-4 py-2 text-sm font-medium text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-lg transition"
                >
                    Close
                </button>
                <PrimaryButton @click="$emit('edit', certificationData)" label="Edit" />
            </div>
        </div>
    </div>
</template>

<style scoped>
.certification-detail {
    min-height: 200px;
}

.description-content {
    line-height: 1.7;
    word-wrap: break-word;
}

.description-content :deep(p) {
    margin-bottom: 0.75rem;
}

.description-content :deep(p:last-child) {
    margin-bottom: 0;
}

.description-content :deep(ul),
.description-content :deep(ol) {
    margin-left: 1.25rem;
    margin-bottom: 0.75rem;
}

.description-content :deep(li) {
    margin-bottom: 0.25rem;
}

.description-content :deep(a) {
    color: var(--p-primary-500);
    text-decoration: underline;
}

.description-content :deep(a:hover) {
    color: var(--p-primary-600);
}

.description-content :deep(strong) {
    font-weight: 600;
}

.description-content :deep(img) {
    max-width: 100%;
    height: auto;
    border-radius: 0.375rem;
    margin: 0.5rem 0;
}
</style>
