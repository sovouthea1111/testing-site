<script setup lang="ts">
import { computed } from 'vue'
import { dashboardItems, type DashboardItem } from '~/composables/admin/dashboard-items'
import { Icon } from '@iconify/vue'
import PrimaryButton from '~/components/admin/PrimaryButton.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import NumberCountAnimation from '~/components/admin/NumberCountAnimation.vue'
import { allDashboards } from '~/composables/admin/dashboard-api'

definePageMeta({
    layout: 'admin',
})

const { data: dashboards, pending: isLoading, error } = await useAsyncData(
    'dashboards',
    () => allDashboards(),
    { server: false }
)

const dashboard = computed<DashboardItem[]>(() => {
    const data = dashboards.value || {}

    return dashboardItems.map(item => {
        let count = 0

        switch (item.name) {
            case 'Certificates':
                count = data.certificates_count || 0
                break
            case 'Companies':
                count = data.companies_count || 0
                break
            case 'Categories':
                count = data.categories_count || 0
                break
            case 'Sub Categories':
                count = data.sub_categories_count || 0
                break
            case 'Users':
                count = data.users_count || 0
                break
            case 'Certifications':
                count = data.certifications_count || 0
                break
        }

        return { ...item, number: String(count) }
    })
})
</script>

<template>
    <div class="p-6">
        <div v-if="error"
            class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
            <p class="text-red-600 dark:text-red-400">{{ error }}</p>
        </div>

        <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div v-for="i in 6" :key="i" class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 animate-pulse">
                <div class="flex justify-between items-start mb-6">
                    <div class="w-14 h-14 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    <div class="flex flex-col items-end gap-2">
                        <div class="w-16 h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        <div class="w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    </div>
                </div>
                <div class="flex justify-between gap-4">
                    <div class="w-20 h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    <div class="w-20 h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
            </div>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div v-for="item in dashboard" :key="item.url"
                class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 transition-all duration-300 hover:shadow-xl border border-gray-100 dark:border-gray-700">
                <div class="flex justify-between items-start mb-6">
                    <Icon :icon="item.icon" class="w-14 h-14 text-primary-600 dark:text-primary-400" />
                    <div class="flex flex-col items-end">
                        <NumberCountAnimation :start="0" :end="Number(item.number)" :duration="2000"
                            class="text-2xl font-bold text-gray-900 dark:text-white" />
                        <Paragraph class="text-sm font-medium text-gray-600 dark:text-gray-300">
                            {{ item.name }}
                        </Paragraph>
                    </div>
                </div>

                <div class="flex justify-between gap-4">
                    <PrimaryButton :is-url="true" type-btn="button" label="Create" :url="`/admin/${item.url}/create`"
                        class="bg-primary-600 hover:bg-primary-700 text-white dark:bg-primary-500 dark:hover:bg-primary-600" />
                    <PrimaryButton :is-url="true" type-btn="button" label="View" :url="`/admin/${item.url}`"
                        css-wrapper="border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200" />
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped></style>
