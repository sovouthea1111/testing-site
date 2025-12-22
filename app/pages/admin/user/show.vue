<script setup lang="ts">
import { ref } from 'vue'
import Thumbnail from '~/components/admin/Thumbnail.vue'
import Heading2 from '~/components/typography/Heading2.vue'
import Heading4 from '~/components/typography/Heading4.vue'
import Paragraph from '~/components/typography/Paragraph.vue'

interface Props {
    userData: any
}

const props = defineProps<Props>()
const emit = defineEmits(['close'])

const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}
</script>

<template>
    <div class="space-y-6">
        <div class="flex items-center gap-6 pb-6 border-b border-surface-200 dark:border-surface-700">
            <Thumbnail 
                :image="userData?.image" 
                size="md" 
                css-image="w-24 h-24 rounded-full object-cover border-4 border-surface-100 dark:border-surface-800"
            />
            <div>
                <Heading2>{{ userData?.name || 'Unknown User' }}</Heading2>
                <Paragraph is-small class="text-surface-500 dark:text-surface-400 mt-1">
                    {{ userData?.email || 'No email provided' }}
                </Paragraph>
                
                <div class="flex gap-2 mt-3">
                    <span class="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full text-xs font-semibold uppercase tracking-wide">
                        Active
                    </span>
                    <span v-if="userData?.role" class="px-3 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded-full text-xs font-semibold uppercase tracking-wide">
                        {{ userData.role }}
                    </span>
                </div>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div class="space-y-4">
                <Heading4 class="text-surface-400 dark:text-surface-500 uppercase tracking-widest mb-4">
                    Contact Details
                </Heading4>
                
                <div class="group">
                    <label class="block text-xs font-medium text-surface-500 dark:text-surface-400 mb-1 group-hover:text-primary-500 transition-colors">Name</label>
                    <Paragraph class="text-surface-900 dark:text-surface-0">
                        {{ userData?.name || 'N/A' }}
                    </Paragraph>
                </div>

                <div class="group">
                    <label class="block text-xs font-medium text-surface-500 dark:text-surface-400 mb-1 group-hover:text-primary-500 transition-colors">Email</label>
                    <Paragraph class="text-surface-900 dark:text-surface-0 break-all">
                        {{ userData?.email || 'N/A' }}
                    </Paragraph>
                </div>
            </div>

            <div class="space-y-4">
                <Heading4 class="text-surface-400 dark:text-surface-500 uppercase tracking-widest mb-4">
                    System Data
                </Heading4>

                <div class="group">
                    <label class="block text-xs font-medium text-surface-500 dark:text-surface-400 mb-1 group-hover:text-primary-500 transition-colors">User ID</label>
                    <Paragraph class="font-mono text-surface-900 dark:text-surface-0 bg-surface-50 dark:bg-surface-800 px-2 py-1 rounded inline-block">
                        #{{ userData?.id }}
                    </Paragraph>
                </div>

                <div class="group">
                    <label class="block text-xs font-medium text-surface-500 dark:text-surface-400 mb-1 group-hover:text-primary-500 transition-colors">Registered Date</label>
                    <Paragraph is-small class="text-surface-700 dark:text-surface-200">
                        {{ formatDate(userData?.created_at) }}
                    </Paragraph>
                </div>

                <div class="group">
                    <label class="block text-xs font-medium text-surface-500 dark:text-surface-400 mb-1 group-hover:text-primary-500 transition-colors">Last Updated</label>
                    <Paragraph is-small class="text-surface-700 dark:text-surface-200">
                        {{ formatDate(userData?.updated_at) }}
                    </Paragraph>
                </div>
            </div>
        </div>

        <div class="flex justify-end pt-6 border-t border-surface-200 dark:border-surface-700 mt-2">
            <button 
                @click="$emit('close')" 
                class="px-5 py-2.5 border border-surface-300 dark:border-surface-600 text-surface-700 dark:text-surface-200 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800 transition">
                Close
            </button>
        </div>
    </div>
</template>