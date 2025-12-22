<template>
    <Tag :class="cssWrapper" :value="status" :severity="severity" />
</template>

<script setup>
import Tag from 'primevue/tag'
defineProps({
    cssWrapper: {
        type: String,
        default: 'ml-1'
    },
    status: {
        type: String,
        required: true,
        validator: (value) => ['Valid', 'Expired', 'Registered', 'N/A'].includes(value)
    },
    severity: {
        type: String,
        required: true,
        validator: (value) => ['success', 'danger', 'info'].includes(value)
    }
})
</script>