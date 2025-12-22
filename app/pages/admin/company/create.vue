<script setup lang="ts">
import CompanyForm from '~/components/admin/company/CompanyForm.vue'

const emit = defineEmits(['success', 'cancel'])

const props = defineProps({
    flash: {
        type: Object,
        default: () => ({})
    }
})

const handleSuccess = (response: any) => {
    emit('success', response)
}

const handleCancel = () => {
    emit('cancel')
}
</script>

<template>
    <CompanyForm :flash="flash" @success="handleSuccess" @cancel="handleCancel" />
</template>

<style scoped></style>