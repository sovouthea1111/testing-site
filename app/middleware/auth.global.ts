import { useAuthStore } from '~/composables/useAuth'

export default defineNuxtRouteMiddleware((to, from) => {
    if (import.meta.server) {
        return
    }

    const authStore = useAuthStore()

    if (!authStore.token) {
        authStore.loadToken()
    }

    const isAdminRoute = to.path.startsWith('/admin')

    if (isAdminRoute) {
        if (!authStore.isAuthenticated) {
            return navigateTo('/login', { replace: true })
        }

        const user = authStore.user as any
        if (user?.role === 'admin_certification' && !to.path.startsWith('/admin-certification')) {
            return navigateTo('/admin-certification/certificate', { replace: true })
        }
    }
})
