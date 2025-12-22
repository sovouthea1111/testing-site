<template>
    <Dialog v-model:visible="visible" header="Certificate Details" closable escape :dismissableMask="true" modal
        :blockScroll="true" :style="{ width: '45vw', maxWidth: '750px' }"
        :breakpoints="{ '1199px': '75vw', '575px': '90vw' }" class="p-fluid certificate-dialog" @hide="closeModal">
        <div class="w-full overflow-x-auto">
            <table class="w-full border-collapse bg-white shadow-sm rounded-lg">
                <tbody class="divide-y divide-gray-200">
                    <tr class="hover:bg-gray-50">
                        <td class="p-4 w-1/3">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-id-card text-blue-600" />
                                <span class="font-medium text-gray-700">Certificate No</span>
                            </div>
                        </td>
                        <td class="p-4">
                            <span class="font-bold">{{ certificate?.certificate_number }}</span>
                        </td>
                    </tr>

                    <tr class="hover:bg-gray-50">
                        <td class="p-4">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-building text-blue-600" />
                                <span class="font-medium text-gray-700">Company</span>
                            </div>
                        </td>
                        <td class="p-4">{{ certificate?.company_name }}</td>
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
                                <span>{{ certificate?.country_name }}</span>
                                <img v-if="countryFlagUrl" :src="countryFlagUrl" :alt="certificate?.country_name"
                                    class="h-6 border" loading="lazy" />
                            </div>
                        </td>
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
                                <p>{{ certificate?.address }}</p>
                                <p v-if="certificate?.address_two">
                                    {{ certificate?.address_two }}
                                </p>
                                <p v-if="certificate?.address_three">
                                    {{ certificate?.address_three }}
                                </p>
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
                            <EditorDisplay :content="certificate?.scope" />
                        </td>
                    </tr>

                    <tr class="hover:bg-gray-50">
                        <td class="p-4">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-check-circle text-blue-600" />
                                <span class="font-medium text-gray-700">Scheme</span>
                            </div>
                        </td>
                        <td class="p-4">{{ certificate?.scheme }}</td>
                    </tr>

                    <tr v-if="certificate?.registration_date && certificate?.registration_date !== 'N/A'" class="hover:bg-gray-50">
                        <td class="p-4">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-calendar text-blue-600" />
                                <span class="font-medium text-gray-700">Registration Date</span>
                            </div>
                        </td>
                        <td class="p-4">{{ certificate.registration_date }}</td>
                    </tr>

                    <tr v-if="certificate?.expiry_date && certificate?.expiry_date !== 'N/A'" class="hover:bg-gray-50">
                        <td class="p-4">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-clock text-blue-600" />
                                <div class="flex items-center gap-2">
                                    <span class="font-medium text-gray-700">Expiry Date</span>
                                </div>
                            </div>
                        </td>
                        <td class="p-4">
                            <ExpiryStatusTag :status="certificate?.expiry_status"
                                :severity="certificate?.expiry_status_severity" />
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

<script setup>
import { computed, toRefs } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import EditorDisplay from '~/components/admin/EditorDisplay.vue'
import ExpiryStatusTag from '~/components/admin/certificate/ExpiryStatusTag.vue'
import { isDirectUrl, getImagePath } from '~/utils/imageUtils'
const props = defineProps({
    certificate: {
        type: Object,
        required: true
    },
    isVisible: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits(['update:isVisible'])

const { certificate, isVisible } = toRefs(props)

const visible = computed({
    get: () => isVisible.value,
    set: value => emit('update:isVisible', value)
})

const closeModal = () => {
    visible.value = false
}

const countryFlagUrl = computed(() => {
    if (!certificate.value?.countryFlag) return ''
    return isDirectUrl(certificate.value.countryFlag)
        ? certificate.value.countryFlag
        : getImagePath(certificate.value.countryFlag)
})

</script>