<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Icon } from '@iconify/vue'
import InputLabel from '~/components/admin/InputLabel.vue'
import Heading3 from '~/components/typography/Heading3.vue'
import { baseURL } from '~/composables/useApiService'

definePageMeta({
    layout: false,
    middleware: 'guest'
})



export interface PageProps {
    errors?: Record<string, string>
}

const { errors = {} } = defineProps<PageProps>()

const { login } = useAuth()
const showPassword = ref(false)
const form = ref({
    email: '',
    password: '',
    rememberMe: false
})
const fieldErrors = ref<Record<string, string | undefined>>({ ...errors })
const loading = ref(false)
const generalError = ref<string>('')

const passwordIcon = computed(() =>
    showPassword.value ? 'akar-icons:eye-open' : 'quill:eye-closed'
)

const togglePassword = () => {
    showPassword.value = !showPassword.value
}

const validateForm = () => {
    let isValid = true
    fieldErrors.value = {}

    if (!form.value.email) {
        fieldErrors.value.email = 'Email is required'
        isValid = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
        fieldErrors.value.email = 'Please enter a valid email address'
        isValid = false
    }

    if (!form.value.password) {
        fieldErrors.value.password = 'Password is required'
        isValid = false
    } else if (form.value.password.length < 6) {
        fieldErrors.value.password = 'Password must be at least 6 characters'
        isValid = false
    }

    return isValid
}

const handleLogin = async () => {
    generalError.value = ''

    if (!validateForm()) {
        return
    }

    loading.value = true

    try {
        const result = await login(
            form.value.email,
            form.value.password,
            form.value.rememberMe
        )

        if (!result.success) {
            generalError.value = result.error || 'Login failed. Please try again.'
        }
    } catch (error: any) {
        generalError.value = error?.message || 'An unexpected error occurred'
    } finally {
        loading.value = false
    }
}

watch(
    () => form.value,
    (newVal, oldVal) => {
        if (newVal.email !== oldVal.email) {
            fieldErrors.value.email = undefined
            generalError.value = ''
        }
        if (newVal.password !== oldVal.password) {
            fieldErrors.value.password = undefined
            generalError.value = ''
        }
    },
    { deep: true }
)
</script>

<template>
    <div class="bg-primary h-screen w-full">
        <div class="grid grid-cols-1 md:grid-cols-2 h-full w-full">
            <div class="flex justify-center items-center">
                <div class="w-full max-w-md px-6">
                    <div class="text-center">
                        <img v-once src="/images/ACMCert-logo.png" alt="ACM Logo" class="mx-auto mb-8 w-16 h-16" />
                        <Heading3 class="text-3xl font-extrabold">Sign in to your account</Heading3>
                    </div>

                    <form @submit.prevent="handleLogin" class="space-y-6 mt-8">
                        <div v-if="generalError" class="bg-red-50 border border-red-200 rounded-lg p-3">
                            <p class="text-red-600 text-sm">{{ generalError }}</p>
                        </div>

                        <div>
                            <InputLabel label="Email" type="email" name="email" placeholder="Enter your email"
                                v-model="form.email" class="outline-none" />
                            <span v-if="fieldErrors.email" class="text-red-500 text-sm">{{
                                fieldErrors.email
                                }}</span>
                        </div>

                        <div>
                            <div class="relative">
                                <InputLabel label="Password" name="password" :type="showPassword ? 'text' : 'password'"
                                    placeholder="Enter your password" v-model="form.password" />
                                <button type="button" @click="togglePassword"
                                    class="absolute inset-y-0 right-3 top-7 flex items-center text-gray-400 hover:text-gray-600">
                                    <Icon :icon="passwordIcon" class="h-5 w-5" />
                                </button>
                            </div>
                            <span v-if="fieldErrors.password" class="text-red-500 text-sm">{{
                                fieldErrors.password
                                }}</span>
                        </div>

                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <input id="remember-me" v-model="form.rememberMe" type="checkbox"
                                    class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                                <label for="remember-me" class="ml-2 text-sm text-gray-700">Remember me</label>
                            </div>
                        </div>

                        <div>
                            <button type="submit" :disabled="loading"
                                class="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-70 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
                                <span v-if="loading">Signing in...</span>
                                <span v-else>Sign In</span>
                                <Icon v-if="!loading" icon="akar-icons:arrow-right" class="h-5 w-5 ml-2" />
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            <div class="hidden md:block border-l-2">
                <img :src="`${baseURL}/images/social-accountability.jpg`" alt="Login Banner"
                    class="w-full h-full object-cover" loading="lazy" />
            </div>
        </div>
    </div>
</template>
