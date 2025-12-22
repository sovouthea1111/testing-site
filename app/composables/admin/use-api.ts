import { useAuth } from '~/composables/useAuth'
import { navigateTo, useCookie, useRuntimeConfig } from '#app'
import { $fetch } from 'ofetch'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'

interface FetchOptions {
    method?: HttpMethod
    body?: Record<string, unknown> | null
    headers?: Record<string, string>
    [key: string]: unknown
}

export const useApi = () => {
    const auth = useAuth()
    const config = useRuntimeConfig()

    const apiFetch = async <T = unknown>(endpoint: string, options: FetchOptions = {}): Promise<T> => {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...options.headers,
        }
        let token: string | undefined
        if (process.client) {
            token = auth.accessToken?.value ?? undefined
        } else {
            token = useCookie('token').value ?? undefined
        }
        if (token) {
            headers['Authorization'] = `Bearer ${token}`
        }
        try {
            const response = await $fetch<T>(endpoint, {
                baseURL: config.public.apiBase as string,
                ...options,
                headers,
            })
            return response as unknown as T
        } catch (error: unknown) {
            const err = error as { response?: { status?: number } }
            if (err.response?.status === 401) {
                auth.logout()
                navigateTo('/login')
            }
            throw error
        }
    }

    return { apiFetch }
}