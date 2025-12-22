<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { Icon } from '@iconify/vue'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '~/components/admin/dailog'

interface Company {
    value: number
    companyName: string
    countryName: string
    scheme: string
    scope: string
}

const props = defineProps({
    placeholder: { type: String, default: 'Choose Company' },
    cssSelect: { type: String, default: 'w-64' },
    styleLabel: { type: String, default: '' },
    label: { type: String, default: 'Company' },
    options: { type: Array as () => Company[], default: () => [] },
    modelValue: { type: Array as () => Company[], default: () => [] }
})

const emit = defineEmits<{
    (e: 'update:modelValue', value: Company[]): void
    (e: 'add-new'): void
}>()
const selectedCompany = ref<Company[]>(props.modelValue || [])
const searchQuery = ref('')
const isOpen = ref(false)
const isLoading = ref(false)
const selectedIndex = ref(-1)

watch(
    () => props.modelValue,
    (newVal: Company[]) => {
        selectedCompany.value = newVal
    }
)

watch(selectedCompany, (newVal: Company[]) => {
    emit('update:modelValue', newVal)
})

function selectCompany(company: Company) {
    selectedCompany.value = [company]
    isOpen.value = false
    selectedIndex.value = -1
}

function clearSelection() {
    selectedCompany.value = []
    searchQuery.value = ''
}

const filteredCompanies = computed(() => {
    if (!searchQuery.value) return props.options
    const query = searchQuery.value.toLowerCase()
    return props.options.filter(company =>
        company.companyName.toLowerCase().includes(query) ||
        company.scheme.toLowerCase().includes(query) ||
        company.scope.toLowerCase().includes(query)
    )
})

const resultCount = computed(() => filteredCompanies.value.length)
</script>

<template>
    <div class="flex flex-col gap-2">
        <span :class="props.styleLabel">{{ props.label }}</span>
        <div class="flex items-center gap-2">
            <div class="flex-1 p-2 border rounded-md min-h-[42px] flex items-center justify-between group"
                :class="selectedCompany.length ? 'bg-white' : 'bg-gray-50'">
                <span v-if="selectedCompany.length" class="text-sm">
                    {{ selectedCompany[0]?.companyName }}
                </span>
                <span v-else class="text-sm text-gray-500">{{ props.placeholder }}</span>
                <button v-if="selectedCompany.length" @click.prevent="clearSelection"
                    class="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Icon icon="mdi:close" class="w-4 h-4 text-gray-400 hover:text-gray-600" />
                </button>
            </div>
            <Dialog v-model:open="isOpen">
                <DialogTrigger asChild>
                    <button class="p-2 border rounded-md hover:bg-gray-50 transition-colors" type="button">
                        <Icon icon="mdi:plus" class="w-5 h-5" />
                    </button>
                </DialogTrigger>
                <DialogContent class="sm:max-w-[750px]">
                    <DialogHeader>
                        <DialogTitle class="flex items-center gap-2">
                            Select Company
                        </DialogTitle>
                    </DialogHeader>
                    <div class="py-4">
                        <div class="mb-4 relative">
                            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Icon icon="mdi:magnify" class="w-5 h-5 text-gray-400" />
                            </div>
                            <input v-model="searchQuery" type="text" placeholder="Search companies..."
                                class="w-full pl-10 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div class="text-sm text-gray-500 mb-2">
                            {{ resultCount }} {{ resultCount === 1 ? 'result' : 'results' }}
                        </div>
                        <div class="max-h-[400px] overflow-y-auto">
                            <div v-if="isLoading" class="flex justify-center items-center py-8">
                                <Icon icon="mdi:loading" class="w-6 h-6 animate-spin text-gray-400" />
                            </div>
                            <div v-else-if="filteredCompanies.length === 0" class="text-center py-8 text-gray-500">
                                <Icon icon="mdi:alert-circle-outline" class="w-8 h-8 mx-auto mb-2" />
                                <p>No companies found</p>
                                <p class="text-sm">Try adjusting your search</p>
                            </div>
                            <div v-else v-for="(company, index) in filteredCompanies" :key="company.value"
                                class="p-4 border-b last:border-b-0 hover:bg-gray-50 cursor-pointer transition-colors"
                                :class="{ 'bg-blue-50': index === selectedIndex }" @click="selectCompany(company)">
                                <div class="flex flex-col gap-2">
                                    <div class="flex items-center gap-2">
                                        <Icon icon="mdi:office-building-outline" class="w-5 h-5 text-gray-500" />
                                        <span class="font-medium">{{ company.companyName }}</span>
                                    </div>
                                    <div class="flex flex-col gap-1 pl-7">
                                        <div class="flex items-center gap-2 text-sm text-gray-600">
                                            <Icon icon="mdi:certificate-outline" class="w-4 h-4" />
                                            <span>Scheme: {{ company.scheme }}</span>
                                        </div>
                                        <div class="flex items-start gap-2 text-sm text-gray-600">
                                            <Icon icon="mdi:domain" class="w-4 h-4 mt-1" />
                                            <div class="flex-1">
                                                <span>Scope: <span v-html="company.scope"></span></span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    </div>
</template>