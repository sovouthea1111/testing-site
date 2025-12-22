<script setup lang="ts">
  import { ref, watch, onMounted } from 'vue'
  import PrimaryButton from '~/components/admin/PrimaryButton.vue'
  import InputLabel from '~/components/admin/InputLabel.vue'
  import ToggleSwitch from 'primevue/toggleswitch'
  import SelectLabel from '~/components/admin/SelectLabel.vue'
  import { Icon } from '@iconify/vue'
  import { createCategory } from '~/composables/admin/category'
  import { allSubCategories } from '~/composables/admin/sub-category'
  import SubcategoryCreateForm from '~/pages/admin/sub-category/create.vue'
  import Toast from '~/components/admin/Toast.vue'
  import Popup from '~/components/admin/Popup.vue'

  const loading = ref(false)

  interface Message {
    name: string
    url: string
    subCategoryId: string
    status: string
  }
  interface categoryField {
    name: string
    url: string
    subCategoryId: string[] | undefined
    status: boolean | undefined
  }

  const props = defineProps({
    flash: {
      type: Object,
      default: () => ({})
    },
    subCategories: {
      type: Array,
      default: () => []
    }
  })
  const selectedSubCategory = ref<any[]>([])
  const optionsSubCategories = ref<any[]>([])
  const showSubcategoryCreateForm = ref(false)
  const emit = defineEmits(['success'])

  const formData = ref<categoryField>({
    name: '',
    url: '',
    subCategoryId: undefined,
    status: false
  })

  const message = ref<Message>({
    name: '',
    url: '',
    subCategoryId: '',
    status: ''
  })
  const showToast = ref(false)
  const flash = ref({
    message: '',
    status: ''
  })
  const lastCreatedSubCategoryId = ref<number | null>(null)

  const resetForm = () => {
    formData.value = {
      name: '',
      url: '',
      subCategoryId: undefined,
      status: false
    }
    message.value = {
      name: '',
      url: '',
      subCategoryId: '',
      status: ''
    }
    selectedSubCategory.value = []
  }

  const handleSave = async () => {
    loading.value = true
    const payload = {
      ...formData.value,
      status: formData.value.status ? 1 : 0,
      sub_category_id: Array.isArray(selectedSubCategory.value)
        ? selectedSubCategory.value.map((opt: any) => opt.id)
        : []
    }
    const response = await createCategory(payload)
    if (response) {
      emit('success', response)
      resetForm()
      loading.value = false
    }
  }
  const openPopupCreateSubCategory = () => {
    showSubcategoryCreateForm.value = true
  }
  const fetchSubCategories = async () => {
    try {
      const response = await allSubCategories(1, 100, '')
      const list = response?.data?.data || []
      optionsSubCategories.value = Array.isArray(list)
        ? list.map((item: any) => ({
            id: item.id,
            label: item.name
          }))
        : []
      if (lastCreatedSubCategoryId.value) {
        const opt = optionsSubCategories.value.find(o => Number(o.id) === Number(lastCreatedSubCategoryId.value))
        if (opt) {
          const exists = selectedSubCategory.value.some(s => Number(s.id) === Number(opt.id))
          if (!exists) selectedSubCategory.value = [...selectedSubCategory.value, opt]
        }
        lastCreatedSubCategoryId.value = null
      }
    } catch (_) {
      optionsSubCategories.value = []
    }
  }
  onMounted(fetchSubCategories)

  watch(
    formData,
    (newVal, oldVal) => {
      Object.keys(newVal).forEach(key => {
        if (
          newVal[key as keyof categoryField] !==
            oldVal[key as keyof categoryField] &&
          message.value[key as keyof Message]?.length
        ) {
          message.value[key as keyof Message] = ''
        }
      })
    },
    { deep: true }
  )
  watch(
    () => formData.value.status,
    (val, oldVal) => {
      if (oldVal === true && val === false) {
        selectedSubCategory.value = []
      }
    }
  )

  const closeSubcategories = () => {
    showSubcategoryCreateForm.value = false
  }

  const handleSubcategoryCreateSuccess = async (response: any) => {
    if (response) {
      closeSubcategories()
      flash.value = {
        message: 'Sub Category created successfully',
        status: 'success'
      }
      showToast.value = true
      setTimeout(() => {
        showToast.value = false
      }, 3000)
      const created = response?.data?.data
      lastCreatedSubCategoryId.value = created?.id ?? null
      await fetchSubCategories()
    }
  }
</script>

<template>
  <Toast v-if="showToast" :message="flash.message" :type="flash.status" @close="showToast = false" />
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
      <div class="col-span-2">
        <InputLabel
          label="Uniform Resource Locator ( URL)"
          type="text"
          placeholder="Enter URL"
          v-model="formData.url"
        />
        <span class="text-red-500 text-sm">{{ message?.url }}</span>
      </div>
      <div class="col-span-2">
        <div class="relative">
          <label for="status" class="inline-flex items-center mb-2">
            Status
            <span class="ml-1 cursor-help group relative">
              <Icon icon="tabler:info-circle" class="text-gray-600" />
              <span
                class="invisible group-hover:visible absolute z-10 bg-gray-800 text-white text-xs rounded-md px-3 py-2 -right-56 -top-1 w-56 shadow-lg"
              >
                Toggle switch to enable or disable the sub-category
              </span>
            </span>
          </label>
        </div>
        <ToggleSwitch
          :inputId="'status'"
          class="custom-toggle"
          v-model="formData.status"
          aria-label="Status"
        >
          <template #handle="{ checked }">
            <i
              class="rounded-full text-black bg-white px-0.5"
              :class="[
                '!text-xs pi',
                { 'pi-check': checked, 'pi-times': !checked }
              ]"
            />
          </template>
        </ToggleSwitch>
        <span class="text-red-500 text-sm">{{ message?.status }}</span>
      </div>
      <div class="col-span-2">
        <div class="grid grid-cols-2 gap-4">
          <div v-if="formData.status == true || selectedSubCategory.length > 0">
            <SelectLabel
              :multipleSelect="true"
              :detail-select="false"
              :normal-select="false"
              label="Select Sub Category"
              :options="optionsSubCategories"
              :error="message.subCategoryId"
              v-model="selectedSubCategory"
              placeholder="Select"
            />
          </div>
          <div class="col-span-1" v-if="formData.status == true">
            <PrimaryButton
              type-btn="button"
              class="w-fit h-fit mt-7 cursor-pointer"
              is-icon=""
              :is-url="false"
              label="Add new Sub Category"
              @click="openPopupCreateSubCategory"
            />
          </div>
        </div>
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
  <Popup
    :is-popup="showSubcategoryCreateForm"
    header="Add new Sub Category"
    @close-popup="closeSubcategories"
    css-wrapper="w-[60rem]"
  >
    <SubcategoryCreateForm
      @success="handleSubcategoryCreateSuccess"
      @cancel="closeSubcategories"
    />
  </Popup>
</template>
<style scoped>
  .custom-toggle {
    --p-toggleswitch-checked-background: rgb(164, 203, 60);
    --p-toggleswitch-checked-border-color: rgb(164, 203, 60);
    --p-toggleswitch-handle-checked-background: rgb(164, 203, 60);
  }
</style>
