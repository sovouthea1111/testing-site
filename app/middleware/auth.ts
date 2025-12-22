import { useAuthStore } from '~/composables/useAuth'

export default defineNuxtRouteMiddleware((to, from) => {
    if (import.meta.server) {
        return
    }

    const authStore = useAuthStore()

    if (!authStore.token) {
        authStore.loadToken()
    }

    if (!authStore.isAuthenticated) {
        return navigateTo('/login', { replace: true })
    }
})