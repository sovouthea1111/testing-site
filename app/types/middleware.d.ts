import type { NavigationGuard } from 'vue-router'

declare module '#app' {
    interface PageMeta {
        middleware?: 'auth' | 'guest' | NavigationGuard | Array<'auth' | 'guest' | NavigationGuard> | string | string[]
    }
}

declare module 'nuxt/app' {
    interface PageMeta {
        middleware?: 'auth' | 'guest' | NavigationGuard | Array<'auth' | 'guest' | NavigationGuard> | string | string[]
    }
}
