import { defineNuxtPlugin } from '#app'
import { useAuth } from '~/composables/useAuth'

export default defineNuxtPlugin(() => {
    if (process.client) {
        const auth = useAuth()
        auth.initAuth()
    }
})
