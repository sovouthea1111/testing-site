import { useAuthStore } from '~/composables/useAuth'

export default defineNuxtPlugin(() => {
    if (import.meta.client) {
        const authStore = useAuthStore()
        authStore.loadToken()
    }
})
