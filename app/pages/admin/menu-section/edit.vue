<script setup lang="ts">
  import { ref, watch, onMounted } from 'vue'
  import SelectLabel from '~/components/admin/SelectLabel.vue'
  import PrimaryButton from '~/components/admin/PrimaryButton.vue'
  import InputLabel from '~/components/admin/InputLabel.vue'
  import UploadImage from '~/components/admin/UploadImage.vue'
  import Popup from '~/components/admin/Popup.vue'
  import SEOForm from '~/pages/admin/menu-section/seo-form.vue'
  import { updateMenuSection } from '~/composables/admin/menu-section'
  import { allCategories } from '~/composables/admin/category'
  import { allSubCategories } from '~/composables/admin/sub-category'

  const props = defineProps({
    menu: {
      type: Object,
      default: () => ({})
    },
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
      default: 'Edit Menu Section'
    },
  })

  interface Option {
    id: number
    label: string
    subCategoryIds?: number[]
  }

  const optionsCategory = ref<Option[]>([])

  const formMenu = ref({
    title: props.menu?.title || '',
    image: props.menu?.image || '',
    alt: props.menu?.alt || '',
    category: null as Option | null,
    subCategory: null as Option | null,
    seo: {
      seoId: props.menu?.seo?.id || '',
      metaTitle: props.menu?.seo?.metaTitle || '',
      metaDescription: props.menu?.seo?.metaDescription || '',
      metaKeyword: props.menu?.seo?.metaKeyword || '',
      ogTitle: props.menu?.seo?.ogTitle || '',
      ogDescription: props.menu?.seo?.ogDescription || '',
      image: props.menu?.seo?.image || '',
      alt: props.menu?.seo?.alt || ''
    }
  })
  watch(
    () => props.menu,
    (newVal: any) => {
      if (!newVal) return
      formMenu.value.title = newVal?.title || ''
      formMenu.value.image = newVal?.image || ''
      formMenu.value.alt = newVal?.alt || ''
      formMenu.value.category = null
      formMenu.value.subCategory = null
      const seo = newVal?.seo || {}
      formMenu.value.seo = {
        seoId: seo?.id || '',
        metaTitle: seo?.metaTitle || '',
        metaDescription: seo?.metaDescription || '',
        metaKeyword: seo?.metaKeyword || '',
        ogTitle: seo?.ogTitle || '',
        ogDescription: seo?.ogDescription || '',
        image: seo?.image || '',
        alt: seo?.alt || ''
      }
      const initialCat = newVal?.category
      if (typeof initialCat === 'string' && optionsCategory.value.length) {
        const match = optionsCategory.value.find(opt => opt.label === initialCat)
        if (match) {
          formMenu.value.category = match
        }
      }
      const initialSub = newVal?.subCategory
      if (typeof initialSub === 'string' && subCategoryOptions.value.length) {
        const matchSub = subCategoryOptions.value.find(opt => opt.label === initialSub)
        if (matchSub) {
          formMenu.value.subCategory = matchSub
        }
      }
    },
    { immediate: true }
  )

  const emit = defineEmits([
    'success',
    'upload-start',
    'upload-success',
    'upload-cancel',
    'close-popup'
  ])
  const loading = ref(false)
  const disableSelect = ref(true)
  const subCategoryOptions = ref<Option[]>([])

  const formErrorMenu = ref({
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
  watch(
    subCategoryOptions,
    newValue => {
      disableSelect.value = !newValue || newValue.length === 0
    },
    { immediate: true }
  )
  watch(
    () => formMenu.value.category,
    async (newCategory: Option | null) => {
      const ids = Array.isArray(newCategory?.subCategoryIds)
        ? newCategory!.subCategoryIds
        : []
      if (ids.length > 0) {
        disableSelect.value = false
        const resp = await allSubCategories(1, 100, '')
        const list = resp?.data?.data || []
        const idSet = new Set(ids.map((x: number) => Number(x)))
        subCategoryOptions.value = Array.isArray(list)
          ? list
              .map((item: any) => ({ id: item.id, label: item.name }))
              .filter((opt: any) => idSet.has(Number(opt.id)))
          : []
        const initialSub = props.menu?.subCategory
        if (typeof initialSub === 'string' && initialSub.length) {
          const match = subCategoryOptions.value.find(
            opt => opt.label === initialSub
          )
          if (match) {
            formMenu.value.subCategory = match
          }
        }
      } else {
        disableSelect.value = true
        subCategoryOptions.value = []
        formMenu.value.subCategory = null
      }
    }
  )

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
      const initialCat = props.menu?.category
      if (typeof initialCat === 'string' && initialCat.length) {
        const match = optionsCategory.value.find(
          opt => opt.label === initialCat
        )
        if (match) {
          formMenu.value.category = match
        }
      }
    } catch (_) {
      optionsCategory.value = []
    }
  }
  onMounted(fetchCategories)

  const resetForm = () => {
    formMenu.value = {
      title: '',
      image: '',
      alt: '',
      category: null,
      subCategory: null,
      seo: {
        seoId: '',
        metaTitle: '',
        metaDescription: '',
        metaKeyword: '',
        ogTitle: '',
        ogDescription: '',
        image: '',
        alt: ''
      }
    }
    subCategoryOptions.value = []
  }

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
  const buildPayload = (form: typeof formMenu.value) => ({
    title: form.title,
    image: form.image,
    alt: form.alt,
    category: form.category ? { id: (form.category as Option).id } : null,
    subCategory: form.subCategory
      ? { id: (form.subCategory as Option).id }
      : null,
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

  const submitForm = async () => {
    loading.value = true
    try {
      const res = await updateMenuSection(
        props.menu.id,
        buildPayload(formMenu.value)
      )
      if (res) {
        loading.value = false
        resetForm()
        emit('success', res)
      }
    } catch (err: any) {
      const errors = err?.response?.data?.errors || {}
      formErrorMenu.value = normalizeErrors(errors)
    }
  }
  const updateSEOData = (seoData: any) => {
    formMenu.value.seo = seoData
  }
  const onUploadStart = () => {
    emit('upload-start')
  }
  const onUploadSuccess = (payload: any) => {
    emit('upload-success', payload)
  }
  const onUploadCancel = () => {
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
    <form>
      <div class="px-2 grid grid-cols-2 gap-5">
        <InputLabel
          :error="formErrorMenu.title"
          nme="title"
          label="Title"
          placeholder="Enter company name"
          v-model="formMenu.title"
        />
        <SelectLabel
          :options="optionsCategory"
          :error="formErrorMenu.category"
          name="category"
          label="Select Category"
          v-model="formMenu.category"
        />
        <SelectLabel
          :disable="disableSelect"
          :options="subCategoryOptions"
          name="subCategory"
          label="Select Sub Category"
          v-model="formMenu.subCategory"
        />
        <InputLabel
          v-model="formMenu.alt"
          :error="formErrorMenu?.alt"
          name="alt"
          label="Image Alt"
          placeholder="image-alt"
        />
      </div>
      <div class="px-2 flex flex-col gap-0.5 mt-4 col-span-1">
        <label for="image" class="font-medium">Image</label>
      <UploadImage
        :crop-slide-show="true"
        :crop-normal="false"
        v-model="formMenu.image"
        @file-selected="onUploadStart"
        @upload-success="onUploadSuccess"
        @upload-cancel="onUploadCancel"
      />
        <span class="text-red-500 text-sm">{{ formErrorMenu?.image }}</span>
      </div>
      <div class="px-2 py-6">
        <SEOForm
          @upload-start="onUploadStart"
          @upload-success="onUploadSuccess"
          @upload-cancel="onUploadCancel"
          v-model="formMenu.seo"
          :errors="formErrorMenu.seo"
          @update:modelValue="updateSEOData"
        />
      </div>
      <div class="px-2 mt-6 flex justify-end">
        <PrimaryButton
          :is-loading="loading"
          @click="submitForm"
          type="button"
          label="Save"
          is-icon=""
        />
      </div>
    </form>
  </Popup>
</template>

<style scoped></style>
