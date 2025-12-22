import { defineStore, storeToRefs } from 'pinia'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  token: string | null
  user: unknown
  isAuthenticated: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    accessToken: null,
    refreshToken: null,
    token: null,
    user: null,
    isAuthenticated: false,
  }),

  actions: {
    loadToken() {
      if (import.meta.client) {
        const token = localStorage.getItem('access_token')
        const refresh = localStorage.getItem('refresh_token')
        const storedUser = localStorage.getItem('user')
        if (token) {
          this.accessToken = token
          this.token = token
          this.refreshToken = refresh
          try {
            this.user = storedUser ? JSON.parse(storedUser) : null
          } catch {
            this.user = null
          }
          this.isAuthenticated = true
          return
        }
      }
    },

    setUser(userData: unknown) {
      this.user = userData
      if (import.meta.client) {
        localStorage.setItem('user', JSON.stringify(userData))
      }
    },

    setAuth(token: string, userData: unknown, refreshToken?: string) {
      this.accessToken = token
      this.token = token
      this.user = userData
      this.isAuthenticated = true
      if (refreshToken) {
        this.refreshToken = refreshToken
      }

      if (import.meta.client) {
        localStorage.setItem('access_token', token)
        if (refreshToken) {
          localStorage.setItem('refresh_token', refreshToken)
        }
        localStorage.setItem('user', JSON.stringify(userData))
        const tokenCookie = useCookie('token')
        tokenCookie.value = token
      }
    },

    setTokens(access: string, refresh: string) {
      this.accessToken = access
      this.token = access
      this.refreshToken = refresh
      this.isAuthenticated = true
      if (import.meta.client) {
        localStorage.setItem('access_token', access)
        localStorage.setItem('refresh_token', refresh)
        const tokenCookie = useCookie('token')
        tokenCookie.value = access
      }
    },

    clearAuth() {
      this.accessToken = null
      this.refreshToken = null
      this.token = null
      this.user = null
      this.isAuthenticated = false

      if (import.meta.client) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        const tokenCookie = useCookie('token')
        tokenCookie.value = null
      }
    },

    async refreshAccessToken(apiBase: string) {
      if (!this.refreshToken) {
        return false
      }
      try {
        const response = await $fetch<{ access_token: string; refresh_token: string; token_type: string; user: unknown }>(
          `${apiBase}/refresh-token`,
          {
            method: 'POST',
            body: { refresh_token: this.refreshToken },
          },
        )
        if (response.access_token) {
          this.setAuth(response.access_token, response.user, response.refresh_token)
          return true
        }
        return false
      } catch {
        this.clearAuth()
        return false
      }
    },
  },
})

export const useAuth = () => {
  const store = useAuthStore()
  const { user, isAuthenticated, accessToken } = storeToRefs(store)

  const initAuth = () => {
    store.loadToken()
    if (store.accessToken && import.meta.client) {
      loadUser()
    }
  }

  const loadUser = async () => {
    if (!store.accessToken) return

    try {
      const cfg = useRuntimeConfig()
      const apiBase = cfg.public.apiBase as string
      const response = await $fetch<Record<string, unknown>>(`${apiBase}/user`, {
        headers: { Authorization: `Bearer ${store.accessToken}` },
      })
      store.setUser(response)
    } catch (e) {
      if (import.meta.client) {
        store.clearAuth()
      }
    }
  }

  const login = async (email: string, password: string, rememberMe = false) => {
    try {
      const cfg = useRuntimeConfig()
      const apiBase = cfg.public.apiBase as string
      const response = await $fetch<{ access_token: string; refresh_token: string; token_type: string; user: unknown }>(
        `${apiBase}/login`,
        {
          method: 'POST',
          body: { email, password, remember: rememberMe },
        },
      )
      if (response.access_token) {
        store.setAuth(response.access_token, response.user, response.refresh_token)
        await loadUser()
        
        const user = store.user as any
        if (user?.role === 'admin_certification') {
            await navigateTo('/admin-certification/certificate')
        } else {
            await navigateTo('/admin')
        }
        
        return { success: true }
      }
      return { success: false, error: 'Invalid login response' }
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } }
      return { success: false, error: err?.data?.message || 'Login failed' }
    }
  }

  const logout = async () => {
    try {
      if (store.accessToken) {
        const cfg = useRuntimeConfig()
        const apiBase = cfg.public.apiBase as string
        await $fetch(`${apiBase}/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${store.accessToken}` },
        })
      }
    } catch (e) {
      console.error('Logout API call failed', e)
    }

    store.clearAuth()
    await navigateTo('/login')
    return { success: true, message: 'Logged out successfully' }
  }

  const refreshAccessToken = async () => {
    const cfg = useRuntimeConfig()
    const apiBase = cfg.public.apiBase as string
    return store.refreshAccessToken(apiBase)
  }

  return { user, isAuthenticated, accessToken, login, logout, initAuth, loadUser, refreshAccessToken }
}
