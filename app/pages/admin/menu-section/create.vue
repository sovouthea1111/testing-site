<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import SelectLabel from '~/components/admin/SelectLabel.vue'
  import PrimaryButton from '~/components/admin/PrimaryButton.vue'
  import InputLabel from '~/components/admin/InputLabel.vue'
  import UploadImage from '~/components/admin/UploadImage.vue'
  import Popup from '~/components/admin/Popup.vue'
  import SEOForm from '~/pages/admin/menu-section/seo-form.vue'
  import { createMenuSection } from '~/composables/admin/menu-section'
  import { allCategories } from '~/composables/admin/category'
  import { allSubCategories } from '~/composables/admin/sub-category'

  interface Option {
    id: number
    label: string
    subCategoryIds?: number[]
  }
  interface MenuSectionForm {
    title: string
    image: any
    alt: string
    category: Option | null
    subCategory: Option | null
    seo: {
      metaTitle: string
      metaDescription: string
      metaKeyword: string
      ogTitle: string
      ogDescription: string
      image: any
      alt: string
    }
  }
  const props = defineProps({
    flash: {
      type: Object,
      default: () => ({})
    },
    isPopup: {
      type: Boolean,
      default: false
    },
    header: {
      type: String,
      default: 'Create Menu Section'
    },
  })
  const emit = defineEmits(['success', 'upload-start', 'upload-success', 'upload-cancel', 'cancel', 'close-popup'])
  const hideForm = ref(false)
  const menuSectionForm = ref<MenuSectionForm>({
    title: '',
    image: '',
    alt: '',
    category: null,
    subCategory: null,
    seo: {
      metaTitle: '',
      metaDescription: '',
      metaKeyword: '',
      ogTitle: '',
      ogDescription: '',
      image: '',
      alt: ''
    }
  })
  const subCategory = ref<Option[]>([])
  const loading = ref(false)
  const disableSelect = ref(true)
  const optionsCategory = ref<Option[]>([])
  const menuSectionErrors = ref({
    title: '',
    image: '',
    alt: '',
    category: '',
    seo: {
      metaTitle: '',
      metaDescription: '',
      metaKeyword: '',
      ogTitle: '',
      ogDescription: '',
      image: '',
      alt: ''
    }
  })

  const resetMenuSectionForm = () => {
    menuSectionForm.value = {
      title: '',
      image: '',
      alt: '',
      category: null,
      subCategory: null,
      seo: {
        metaTitle: '',
        metaDescription: '',
        metaKeyword: '',
        ogTitle: '',
        ogDescription: '',
        image: '',
        alt: ''
      }
    }
  }
  const fetchCategories = async () => {
    try {
      const response = await allCategories(1, 100, '')
      const list = response?.data?.data || []
      const parseIds = (val: any): number[] => {
        if (Array.isArray(val)) return val
        if (typeof val === 'string') {
          try {
            const parsed = JSON.parse(val)
            return Array.isArray(parsed) ? parsed : []
          } catch {
            return []
          }
        }
        return []
      }
      optionsCategory.value = Array.isArray(list)
        ? list.map((item: any) => ({
            id: item.id,
            label: item.name,
            subCategoryIds: parseIds(item?.sub_category_id)
              .map((x: any) => Number(x))
              .filter((x: any) => !Number.isNaN(x))
          }))
        : []
    } catch (_) {
      optionsCategory.value = []
    }
  }
  onMounted(fetchCategories)
  const firstError = (errors: any, key: string) =>
    Array.isArray(errors?.[key]) ? errors[key][0] : ''
  const normalizeErrors = (errors: any) => ({
    title: firstError(errors, 'title'),
    image: firstError(errors, 'image'),
    alt: firstError(errors, 'alt'),
    category:
      firstError(errors, 'category') || firstError(errors, 'category.id'),
    seo: {
      metaTitle: firstError(errors, 'seo.metaTitle'),
      metaDescription: firstError(errors, 'seo.metaDescription'),
      metaKeyword: firstError(errors, 'seo.metaKeyword'),
      ogTitle: firstError(errors, 'seo.ogTitle'),
      ogDescription: firstError(errors, 'seo.ogDescription'),
      image:
        firstError(errors, 'seo.ogImage') || firstError(errors, 'seo.image'),
      alt: firstError(errors, 'seo.ogImgAlt') || firstError(errors, 'seo.alt')
    }
  })
  const buildPayload = (form: MenuSectionForm) => ({
    title: form.title,
    image: form.image,
    alt: form.alt,
    category: form.category ? { id: form.category.id } : null,
    subCategory: form.subCategory ? { id: form.subCategory.id } : null,
    seo: {
      metaTitle: form.seo.metaTitle,
      metaDescription: form.seo.metaDescription,
      metaKeyword: form.seo.metaKeyword,
      ogTitle: form.seo.ogTitle,
      ogDescription: form.seo.ogDescription,
      ogImage: form.seo.image,
      ogImgAlt: form.seo.alt
    }
  })
  watch(
    () => menuSectionForm.value.category,
    async (newCategory: Option | null) => {
      const ids = Array.isArray(newCategory?.subCategoryIds)
        ? newCategory!.subCategoryIds
        : []
      if (ids.length > 0) {
        disableSelect.value = false
        const resp = await allSubCategories(1, 100, '')
        const list = resp?.data?.data || []
        const idSet = new Set(ids.map((x: number) => Number(x)))
        subCategory.value = Array.isArray(list)
          ? list
              .map((item: any) => ({ id: item.id, label: item.name }))
              .filter((opt: any) => idSet.has(Number(opt.id)))
          : []
      } else {
        disableSelect.value = true
        subCategory.value = []
      }
    }
  )
  const handleMenuSectionSubmit = async () => {
    loading.value = true
    try {
      const res = await createMenuSection(buildPayload(menuSectionForm.value))
      if (res) {
        resetMenuSectionForm()
        emit('success', res)
      }
    } catch (err: any) {
      const errors = err?.response?.data?.errors || {}
      menuSectionErrors.value = normalizeErrors(errors)
    } finally {
      loading.value = false
    }
  }
  const onUploadStart = () => {
    hideForm.value = true
    emit('upload-start')
  }
  const onUploadSuccess = (payload: any) => {
    hideForm.value = false
    emit('upload-success', payload)
  }
  const onUploadCancel = () => {
    hideForm.value = false
    emit('upload-cancel')
  }
</script>

<template>
  <Popup
    :is-popup="props.isPopup"
    :header="props.header"
    css-wrapper="w-[70rem] max-h-[80vh] overflow-auto rounded-2xl"
    @close-popup="emit('close-popup')"
  >
  <div class="relative">
  <form v-show="!hideForm">
    <div class="px-2 grid grid-cols-2 gap-5">
      <InputLabel
        :error="menuSectionErrors.title"
        name="title"
        label="Title"
        placeholder="Enter Title"
        v-model="menuSectionForm.title"
      />
      <SelectLabel
        :options="optionsCategory"
        :error="menuSectionErrors.category"
        name="category"
        label="Select Category"
        v-model="menuSectionForm.category"
      />
      <SelectLabel
        :disable="disableSelect"
        :options="subCategory"
        name="subCategory"
        label="Select Sub Category"
        v-model="menuSectionForm.subCategory"
      />
      <InputLabel
        v-model="menuSectionForm.alt"
        :error="menuSectionErrors?.alt"
        name="alt"
        label="Image Alt"
        placeholder="image-alt"
      />
    </div>
    <div class="px-2 flex flex-col gap-0.5 mt-4 col-span-1">
      <label class="font-medium">Image</label>
      <UploadImage
        :crop-slide-show="true"
        :crop-normal="false"
        :crop-square="false"
        v-model="menuSectionForm.image"
        @file-selected="onUploadStart"
        @upload-success="onUploadSuccess"
        @upload-cancel="onUploadCancel"
      />
      <span class="text-red-500 text-sm">{{ menuSectionErrors?.image }}</span>
    </div>
    <div class="px-2 py-6">
      <SEOForm
        @upload-start="onUploadStart"
        @upload-success="onUploadSuccess"
        @upload-cancel="onUploadCancel"
        v-model="menuSectionForm.seo"
        :errors="menuSectionErrors.seo"
      />
    </div>
    <div class="px-2 mt-6 flex justify-end">
      <PrimaryButton
        :is-loading="loading"
        @click="handleMenuSectionSubmit"
        label="Save"
        type-btn="button"
        is-icon=""
      />
    </div>
  </form>
  <div v-if="hideForm" class="absolute inset-0 bg-black/20 pointer-events-none"></div>
  </div>
  </Popup>
</template>

<style scoped></style>
