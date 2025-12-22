<script setup lang="ts">
import { ref, onMounted } from 'vue'

const props = defineProps({
    start: {
        type: Number,
        default: 0
    },
    end: {
        type: Number,
        default: 100
    },
    duration: {
        type: Number,
        default: 1000
    }
})
const currentNumber = ref(props.start)

function animateNumber(start: number, end: number, duration: number) {
    let startTime: number | null = null

    function step(timestamp: number) {
        if (!startTime) startTime = timestamp
        const progress = timestamp - startTime
        const percentage = Math.min(progress / duration, 1)
        currentNumber.value = Math.floor(start + (end - start) * percentage)

        if (progress < duration) {
            requestAnimationFrame(step)
        }
    }

    requestAnimationFrame(step)
}

// Automatically start the animation when the component is mounted
onMounted(() => {
    animateNumber(props.start, props.end, props.duration)
})
</script>

<template>
    <span>{{ currentNumber }}</span>
</template>

<style scoped></style>
