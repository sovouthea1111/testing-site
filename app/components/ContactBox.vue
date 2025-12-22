<script setup lang="ts">
import { ref } from 'vue'

interface FormData {
  name: string
  email: string
  postcode: string
  country: string
  subject: string
  message: string
}

interface FormError {
  name: string
  email: string
  message: string
  subject: string
}

const formData = ref<FormData>({
  name: '',
  email: '',
  postcode: '',
  country: '',
  subject: '',
  message: ''
})

const formError = ref<FormError>({
  name: '',
  email: '',
  message: '',
  subject: ''
})

const isLoading = ref(false)

const handleSubmit = async () => {
  formError.value = {
    name: '',
    email: '',
    message: '',
    subject: ''
  }

  isLoading.value = true

  if (
    !formData.value.email ||
    !formData.value.name ||
    !formData.value.message ||
    !formData.value.subject
  ) {
    formError.value = {
      name: !formData.value.name ? 'Name is required' : '',
      email: !formData.value.email ? 'Email is required' : '',
      message: !formData.value.message ? 'Message is required' : '',
      subject: !formData.value.subject ? 'Subject is required' : ''
    }
    isLoading.value = false
    return
  }

  // TODO: Add API call here
  try {
    // const response = await contactService.submit(formData.value)
    // Handle success
    alert('Form submitted successfully! (API integration pending)')
    formData.value = {
      name: '',
      email: '',
      postcode: '',
      country: '',
      subject: '',
      message: ''
    }
  } catch (error: any) {
    // Handle error
    alert('Error submitting form. Please try again.')
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <form id="contact" class="grid grid-cols-2 gap-5 md:gap-7 mb-5 md:mb-7">
    <InputForm
      v-model="formData.name"
      :error="formError.name"
      name="name"
      type="text"
      placeholder="Name:"
      required
    />
    <InputForm
      v-model="formData.email"
      :error="formError.email"
      name="email"
      type="email"
      placeholder="Email:"
      required
    />
    <InputForm
      v-model="formData.postcode"
      name="postcode"
      type="text"
      placeholder="Postcode:"
    />
    <InputForm
      v-model="formData.country"
      name="country"
      type="text"
      placeholder="Country:"
    />
    <InputForm
      v-model="formData.subject"
      :error="formError.subject"
      class="col-span-2"
      name="subject"
      type="text"
      placeholder="Subject:"
    />
    <InputForm
      v-model="formData.message"
      :error="formError.message"
      class="col-span-2"
      name="message"
      rows="9"
      :isTextArea="true"
      placeholder="Write your message here..."
      required
    />
    <div class="col-span-2 flex dark:text-white">
      <Button
        @click="handleSubmit"
        :disabled="isLoading"
        :loading="isLoading"
        class="cursor-pointer"
      >
        <template #text>{{ isLoading ? 'Submitting...' : 'Submit' }}</template>
      </Button>
    </div>
  </form>
</template>

