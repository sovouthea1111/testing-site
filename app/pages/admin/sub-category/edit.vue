<script setup lang="ts">
  import { ref, watch } from 'vue'
  import PrimaryButton from '~/components/admin/PrimaryButton.vue'
  import InputLabel from '~/components/admin/InputLabel.vue'
  import ToggleSwitch from 'primevue/toggleswitch'
  import { updateSubCategory } from '~/composables/admin/sub-category'

  const loading = ref(false)

  interface Message {
    name: string
    url: string
  }
  interface SubCategoryField {
    name: string
    url: string
    status: boolean
  }

 const props = defineProps({
    subCategory: {
        type: Object,
        default: null
    }

})

  const toBoolean = (val: any): boolean => {
    if (typeof val === 'string') {
      const v = val.toLowerCase()
      if (v === 'true' || v === 'active') return true
      if (v === 'false' || v === 'inactive') return false
      return !!val
    }
    if (typeof val === 'number') {
      return val === 1
    }
    return !!val
  }
  const formData = ref<SubCategoryField>({
    name: props.subCategory?.name || '',
    url: props.subCategory?.url || '',
    status: toBoolean(props.subCategory?.status ?? false)
  })
  const message = ref<Message>({
    name: '',
    url: ''
  })

  const resetForm = () => {
    formData.value = {
      name: '',
      url: '',
      status: false
    }
    message.value = {
      name: '',
      url: ''
    }
  }

  const emit = defineEmits(['success'])
  const handleSave = async () => {
    try {
      loading.value = true
      const response = await updateSubCategory(props.subCategory?.id, formData.value)
      if (response) {
        emit('success', response)
        resetForm()
      }
    } finally {
      loading.value = false
    }
  }
  watch(
    () => props.subCategory,
    newVal => {
      formData.value = {
        name: newVal?.name || '',
        url: newVal?.url || '',
        status: toBoolean(newVal?.status ?? false)
      }
    },
    { immediate: true }
  )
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
    <form>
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
           <div class="col-span-1 flex flex-col gap-2">
            <label for="status">Status</label>
            <ToggleSwitch :inputId="'status'" class="custom-toggle" v-model="formData.status" aria-label="Status">
              <template #handle="{ checked }">
                <i class="rounded-full text-black bg-white px-0.5" :class="['!text-xs pi', { 'pi-check': checked, 'pi-times': !checked }]" />
              </template>
            </ToggleSwitch>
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
<style scoped>
.custom-toggle {
  --p-toggleswitch-checked-background: rgb(164, 203, 60);
  --p-toggleswitch-checked-border-color: rgb(164, 203, 60);
  --p-toggleswitch-handle-checked-background: rgb(164, 203, 60);
}
</style>
