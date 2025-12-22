<script setup lang="ts">
  import { ref, watch } from 'vue'
  import PrimaryButton from '~/components/admin/PrimaryButton.vue'
  import InputLabel from '~/components/admin/InputLabel.vue'
  import { createSubCategory } from '~/composables/admin/sub-category'

  const loading = ref(false)

  interface Message {
    name: string
    url: string
  }
  interface SubCategoryField {
    name: string
    url: string
    status: string
  }

  const props = defineProps({
    flash: {
      type: Object,
      default: () => ({})
    }
  })

  const formData = ref<SubCategoryField>({
    name: '',
    url: '',
    status: '1'
  })

  const message = ref<Message>({
    name: '',
    url: ''
  })

  const resetForm = () => {
    formData.value = {
      name: '',
      url: '',
      status: '1'
    }
    message.value = {
      name: '',
      url: ''
    }
  }
  const emit = defineEmits(['success'])
  const handleSave = async () => { 
    const response = await createSubCategory(formData.value)
        if (response) {
            emit('success', response)
            resetForm()
            loading.value = false
        }
  }
  watch(
    formData,
    (newVal, oldVal) => {
      Object.keys(newVal).forEach(key => {
        if (
          newVal[key as keyof SubCategoryField] !==
            oldVal[key as keyof SubCategoryField] &&
          message.value[key as keyof Message]?.length
        ) {
          message.value[key as keyof Message] = ''
        }
      })
    },
    { deep: true }
  )
</script>

<template>
      <form @submit.prevent>
        <div class="px-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="col-span-1">
            <InputLabel
              label="Name"
              type="text"
              placeholder="Enter Name"
              v-model="formData.name"
            />
            <span class="text-red-500 text-sm">{{ message?.name }}</span>
          </div>
          <div class="col-span-1">
            <InputLabel
              label="Uniform Resource Locator ( URL)"
              type="text"
              placeholder="Enter URL"
              v-model="formData.url"
            />
            <span class="text-red-500 text-sm">{{ message?.url }}</span>
          </div>
        </div>
        <div class="flex justify-end mt-4">
          <PrimaryButton
            :is-loading="loading"
            @click="handleSave"
            label="Save"
            type-btn="button"
            isIcon=""
          />
        </div>
      </form>
</template>
