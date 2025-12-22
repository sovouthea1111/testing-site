<template>
    <Dialog v-model:visible="visible" :dismissibleMask="true" :style="{ width: '45vw', maxWidth: '750px' }"
        :breakpoints="{ '1199px': '75vw', '575px': '90vw' }" class="p-fluid company-dialog" header="Company" closable
        escape :dismissableMask="true" modal :blockScroll="true">
        <div class="w-full overflow-x-auto">
            <table class="w-full border-collapse bg-white shadow-sm rounded-lg">
                <tbody class="divide-y divide-gray-200">
                    <tr class="hover:bg-gray-50">
                        <td class="p-4 w-1/3">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-building text-blue-600" />
                                <span class="font-medium text-gray-700">Company</span>
                            </div>
                        </td>
                        <td class="p-4">
                            <span class="font-bold">{{ companyDetail.name }}</span>
                        </td>
                    </tr>

                    <tr class="hover:bg-gray-50">
                        <td class="p-4">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-globe text-blue-600" />
                                <span class="font-medium text-gray-700">Country</span>
                            </div>
                        </td>
                        <td class="p-4">
                            <div class="flex items-center gap-2">
                                <span>{{ companyDetail.country_name }}</span>
                                <img v-if="isDirectUrl(companyDetail.country_flag)" :src="companyDetail.country_flag"
                                    :alt="companyDetail.country_name" class="h-6 border" loading="lazy" />
                                <img v-else :src="getImagePath(companyDetail.country_flag)"
                                    :alt="companyDetail.country_name" class="h-6 border" loading="lazy" />
                            </div>
                        </td>
                    </tr>

                    <tr class="hover:bg-gray-50">
                        <td class="p-4">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-list text-blue-600" />
                                <span class="font-medium text-gray-700">Scope</span>
                            </div>
                        </td>
                        <td class="p-4">
                            <EditorDisplay :content="companyDetail.scope" />
                        </td>
                    </tr>

                    <tr class="hover:bg-gray-50">
                        <td class="p-4">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-check-circle text-blue-600" />
                                <span class="font-medium text-gray-700">Scheme</span>
                            </div>
                        </td>
                        <td class="p-4">{{ companyDetail.scheme }}</td>
                    </tr>

                    <tr class="hover:bg-gray-50">
                        <td class="p-4">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-map-marker text-blue-600" />
                                <span class="font-medium text-gray-700">Address</span>
                            </div>
                        </td>
                        <td class="p-4">
                            <div class="space-y-1">
                                <p>{{ companyDetail.address }}</p>
                                <p v-if="companyDetail.address_two">
                                    {{ companyDetail.address_two }}
                                </p>
                                <p v-if="companyDetail.address_three">
                                    {{ companyDetail.address_three }}
                                </p>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <template #footer>
            <Button class="bg-primary border-0" label="Done" @click="visible = false" />
        </template>
    </Dialog>
</template>

<script setup lang="ts">
import { computed, toRefs } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import EditorDisplay from '~/components/admin/EditorDisplay.vue'
import { isDirectUrl, getImagePath } from '~/utils/imageUtils'

const props = defineProps({
    isVisible: {
        type: Boolean,
        default: false
    },
    companyDetail: {
        type: Object,
        default: () => ({})
    }
})

const emit = defineEmits(['update:isVisible'])

const { isVisible } = toRefs(props)

const visible = computed({
    get: () => isVisible.value,
    set: value => emit('update:isVisible', value)
})

</script>