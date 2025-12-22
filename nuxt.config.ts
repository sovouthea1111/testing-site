import Noir from './app/assets/theme/noir'
// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  srcDir: 'app',
  modules: ['@nuxtjs/tailwindcss', '@primevue/nuxt-module', '@pinia/nuxt'],

  tailwindcss: {
    cssPath: '~/assets/css/tailwind.css',
    configPath: 'tailwind.config.js',
    exposeConfig: false,
    viewer: true,
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'https://testingacm.cbmedia-asia.com/api'
    }
  },

  nitro: {
    prerender: {
      ignore: ['/admin'],
    },
    routeRules: {
      '/api/**': {
        proxy: 'https://testingacm.cbmedia-asia.com/api/**'
      }
    }
  },

  primevue: {
    options: {
      ripple: true,
      theme: {
        preset: Noir,
        options: {
          prefix: 'p',
          darkModeSelector: '.dark',
          cssLayer: false
        }
      }
    }
  },
  css: [
    'primeicons/primeicons.css'
  ],
  components: [
    {
      path: '~/components',
      pathPrefix: false
    }
  ],

  vite: {
    build: {
      sourcemap: false,
      cssMinify: true,
      rollupOptions: {
        output: {
          manualChunks: {
            'primevue': ['primevue'],
            'vue-vendor': ['vue', 'vue-router', 'pinia']
          }
        }
      }
    }
  }
})

