<script setup lang="ts">
import Banner from '~/components/Banner.vue'
import Button from '~/components/Button.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
import InputLabel from '~/components/admin/InputLabel.vue'
import { useAuth } from '~/composables/useAuth'

useHead({
  title: 'Customer Relationship',
  meta: [
    { name: 'description', content: 'Customer Relationship Management' }
  ]
})
const formData = reactive({
  email: '',
  password: ''
})

const { login } = useAuth()
const loading = ref(false)
const errorMsg = ref('')

const submit = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const result = await login(formData.email, formData.password)
    if (!result.success) {
      errorMsg.value = result.error || 'Login failed'
    }
  } catch (e) {
    errorMsg.value = 'An error occurred during login'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <Banner
      :isFull="true"
      image="customer-relation-banner.jpg"
      class="bg-customer from-secondary-80 to-secondary-20 to-90%"
    >
      <template #title>Customer Relationship Management</template>
      <template #body>
        <div class="max-w-xl md:max-w-2xl">
          <form @submit.prevent="submit">
            <div class="flex flex-col gap-4 md:gap-5">
              <div v-if="errorMsg" class="text-red-500 bg-red-100 p-2 rounded">
                {{ errorMsg }}
              </div>
              <InputLabel
                label="Email"
                name="email"
                type="email"
                placeholder="Email:"
                v-model="formData.email"
                autocomplete="username"
              />
              <InputLabel
                label="Password"
                name="password"
                type="password"
                placeholder="Password:"
                v-model="formData.password"
                autocomplete="current-password"
              />
              <!-- <NuxtLink to="">
                <Paragraph
                  :isSmall="true"
                  class="text-white hover:underline transition-all"
                >
                  Forgot email/password
                </Paragraph>
              </NuxtLink> -->
              <div class="inline w-fit">
                <Button type="submit" :disabled="loading" @click="submit">
                  <template #text>{{ loading ? 'Logging in...' : 'Log in' }}</template>
                </Button>
              </div>
            </div>
          </form>
        </div>
      </template>
    </Banner>
  </div>
</template>

<style scoped>
/* Custom styles for the customer relationship page if needed */
</style>


