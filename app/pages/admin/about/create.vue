<script setup lang="ts">
  import { ref } from 'vue'
  import InputLabel from '~/components/admin/InputLabel.vue'
  import PrimaryButton from '~/components/admin/PrimaryButton.vue'
  import { useAboutMenuSections, type AboutField } from '~/types/about'
  import SelectLabel from '~/components/admin/SelectLabel.vue'
  import UploadImage from '~/components/admin/UploadImage.vue'
  import TextEditor from '~/components/admin/TextEditor.vue'
  import Popup from '~/components/admin/Popup.vue'
  import { createAbout } from '~/composables/admin/about-api'

  const props = defineProps({
    isPopup: {
      type: Boolean,
      default: false
    },
    header: {
      type: String,
      default: 'Create About'
    }
  })
  const emit = defineEmits(['close-popup', 'upload-start', 'upload-success', 'upload-cancel', 'submit'])

  const hideForm = ref(false)
  const { menuSectionOptions: menuSectionObject, pending: menuPending, refresh: refreshMenu } = useAboutMenuSections()

  watch(
    () => props.isPopup,
    (newVal) => {
      if (newVal) {
        refreshMenu()
      }
    }
  )

  watch(menuSectionObject, (newVal) => {
    if (newVal.length > 0 && !DataPostForm.value.heroId) {
      DataPostForm.value.heroId = newVal[0]
    }
  })

  const DataPostForm = ref<AboutField>({
    title: '',
    description: '',
    image: '',
    alt: '',
    heroId:
      menuSectionObject.value.length > 0
        ? menuSectionObject.value[0]
        : undefined,
    urlSection: ''
  })
  const message = ref({
    title: '',
    description: '',
    image: '',
    alt: '',
    urlSection: '',
    heroId: ''
  })
  const isLoading = ref(false)

  const resetForm = () => {
    DataPostForm.value = {
      title: '',
      description: '',
      image: '',
      alt: '',
      urlSection: '',
      heroId:
        menuSectionObject.value.length > 0
          ? menuSectionObject.value[0]
          : undefined
    }
    message.value = {
      title: '',
      description: '',
      image: '',
      alt: '',
      urlSection: '',
      heroId: ''
    }
  }
  const handleSave = async () => {
    isLoading.value = true
    message.value = {
      title: '',
      description: '',
      image: '',
      alt: '',
      urlSection: '',
      heroId: ''
    }

    try {
      const payload = {
        ...DataPostForm.value,
        heroId: DataPostForm.value.heroId?.id
      }

      const res = await createAbout(payload)
      emit('submit', res)
      emit('close-popup')
      resetForm()
    } catch (error: any) {
      if (error.response && error.response.data && error.response.data.errors) {
        const errors = error.response.data.errors
        if (errors.title) message.value.title = errors.title[0]
        if (errors.description)
          message.value.description = errors.description[0]
        if (errors.image) message.value.image = errors.image[0]
        if (errors.alt) message.value.alt = errors.alt[0]
        if (errors.urlSection) message.value.urlSection = errors.urlSection[0]
        if (errors.heroId) message.value.heroId = errors.heroId[0]
      }
    } finally {
      isLoading.value = false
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
        <div class="px-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="col-span-1">
          <InputLabel
            :error="message?.title"
            label="Title"
            type="text"
            placeholder="Enter Title"
            v-model="DataPostForm.title"
          />
        </div>
        <div class="col-span-1">
          <InputLabel
            :error="message.urlSection"
            label="Url Section"
            type="text"
            placeholder="Example: About , certificate-verifications"
            v-model="DataPostForm.urlSection"
          />
        </div>
        <div class="col-span-1">
            <div class="gap-4">
              <SelectLabel
                :multipleSelect="false"
                disable
                :detail-select="false"
                :normal-select="true"
                label="Select Menu Section"
                :options="menuSectionObject"
                :error="message.heroId"
                v-model="DataPostForm.heroId"
                placeholder="Select"
                :loading="menuPending"
              />
            </div>
          </div>
        <div class="col-span-1">
          <InputLabel
            :error="message.alt"
            label="Image Alt"
            type="text"
            placeholder="alt"
            v-model="DataPostForm.alt"
          />
        </div>
        <div class="col-span-1">
          <div class="items-center flex-row justify-center w-full">
            <UploadImage
              :crop-square="false"
              v-model="DataPostForm.image"
              @file-selected="onUploadStart"
              @upload-success="onUploadSuccess"
              @upload-cancel="onUploadCancel"
            />
            <small class="text-red-500 text-sm">{{ message?.image }}</small>
          </div>
        </div>
        <div class="col-span-2">
          <div class="card">
            <TextEditor
              v-model="DataPostForm.description"
              placeholder="Start typing your description here..."
            />
            <span class="text-red-500 text-sm"
              >{{ message?.description }}
            </span>
          </div>
        </div>
      </div>
      <div class="flex justify-end mt-4">
        <PrimaryButton
          :is-loading="isLoading"
          @click="handleSave"
          label="Save"
          type-btn="submit"
          isIcon=""
        />
      </div>
    </form>
    <div v-if="hideForm" class="absolute inset-0 bg-black/20 pointer-events-none"></div>
    </div>
  </Popup>
</template>
<style scoped></style>
