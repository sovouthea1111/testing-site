<script setup lang="ts">
import { ref } from 'vue'
import CompanyForm from '~/components/admin/company/CompanyForm.vue'

const props = defineProps({
    company: {
        type: Object,
        default: null
    }

})

const emit = defineEmits(['success', 'cancel'])
const flash = ref({})

const handleSuccess = (response: any) => {
    emit('success', response)
}

const handleCancel = () => {
    emit('cancel')
}
</script>

<template>
    <div class="w-full">
        <CompanyForm :initial-data="props.company" :flash="flash" @success="handleSuccess" @cancel="handleCancel" />
    </div>
</template>

<style scoped></style>
