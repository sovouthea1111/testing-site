import { useAuthStore } from '~/composables/useAuth'

export default defineNuxtRouteMiddleware((to, from) => {
    if (import.meta.server) {
        return
    }

    const authStore = useAuthStore()

    if (!authStore.token) {
        authStore.loadToken()
    }

    if (authStore.isAuthenticated) {
        const user = authStore.user as any
        if (user?.role === 'admin_certification') {
            return navigateTo('/admin-certification/certificate', { replace: true })
        }
        return navigateTo('/admin', { replace: true })
    }
})