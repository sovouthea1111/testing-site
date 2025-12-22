<script setup lang="ts">
  import InputLabel from '~/components/admin/InputLabel.vue'
  import PrimaryButton from '~/components/admin/PrimaryButton.vue'
  import { type AboutField } from '~/types/about'
  import { ref, watch } from 'vue'
  import SelectLabel from '~/components/admin/SelectLabel.vue'
  import UploadImage from '~/components/admin/UploadImage.vue'
  import TextEditor from '~/components/admin/TextEditor.vue'
  import { updateAbout } from '~/composables/admin/about-api'

  const props = defineProps({
    aboutData: {
      type: Object,
      default: () => ({})
    },
    isPopup: {
      type: Boolean,
      default: false
    },
    header: {
      type: String,
      default: 'Edit About'
    }
  })
  const emit = defineEmits([
    'submit',
    'close-popup',
    'upload-start',
    'upload-success',
    'upload-cancel'
  ])

  const hideForm = ref(false)

  const DataPostForm = ref<AboutField>({
    title: '',
    description: '',
    image: '',
    alt: '',
    heroId: [],
    urlSection: ''
  })
  const selectedMenu = ref<[{ id: string; label: string }]>()

  watch(
    () => props.aboutData,
    newVal => {
      if (newVal && Object.keys(newVal).length > 0) {
        DataPostForm.value.title = newVal.title ?? ''
        DataPostForm.value.description = newVal.description ?? ''
        DataPostForm.value.image = newVal.image ?? ''
        DataPostForm.value.alt = newVal.alt ?? ''
        DataPostForm.value.urlSection = newVal.urlSection ?? ''

        if (newVal.heroId) {
          DataPostForm.value.heroId = {
            id: newVal.heroId,
            label: newVal.categoryName
          }
          selectedMenu.value = [
            {
              id: newVal.heroId,
              label: newVal.categoryName
            }
          ]
        } else {
          DataPostForm.value.heroId = []
        }
      }
    },
    { immediate: true, deep: true }
  )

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
      heroId: [] as Array<{ id: string; label: string }>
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
      const currentId = props.aboutData.id
      if (currentId) {
        const payload = {
          ...DataPostForm.value,
          heroId: DataPostForm.value.heroId?.id
        }
        await updateAbout(currentId, payload)
        emit('submit', payload)
        resetForm()
      }
    } catch (error: any) {
      if (error.response && error.response.data && error.response.data.errors) {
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
      <form v-show="!hideForm" @submit.prevent="handleSave">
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
                :options="selectedMenu"
                :error="message.heroId"
                v-model="DataPostForm.heroId"
                placeholder="Select"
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
            label="Save"
            type-btn="submit"
            isIcon=""
          />
        </div>
      </form>
      <div
        v-if="hideForm"
        class="absolute inset-0 bg-black/20 pointer-events-none"
      ></div>
    </div>
  </Popup>
</template>
<style scoped></style>
