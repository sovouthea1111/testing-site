<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { Icon } from '@iconify/vue'
  import { Cropper } from 'vue-advanced-cropper'
  import 'vue-advanced-cropper/dist/style.css'
  import PrimaryButton from './PrimaryButton.vue'
  import Heading4 from '../typography/Heading4.vue'
  import api from '~/composables/admin/api'
  import Thumbnail from './Thumbnail.vue'

  export interface FileUploadFields {
    name: any
    size: number
    type: string
    previewUrl?: any
    croppedFile?: File
  }

  const props = defineProps({
    modelValue: [String, Object],
    cropNormal: {
      type: Boolean,
      default: true
    },
    cropSlideShow: {
      type: Boolean,
      default: false
    },
    cropSquare: {
      type: Boolean,
      default: false
    }
  })
  const emit = defineEmits([
    'update:modelValue',
    'file-selected',
    'upload-success',
    'upload-cancel',
    'error'
  ])

  const parseImageValue = (value: any): any => {
    if (!value) return null
    if (typeof value === 'object') return value
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value)
        if (typeof parsed === 'object' && parsed !== null) {
          return parsed
        }
      } catch {
      }
    }
    return value
  }

  const initializeSelectedFile = (value: any) => {
    if (!value) return null
    const parsedValue = parseImageValue(value)
    return {
      name: parsedValue,
      size: 0,
      type: '',
      previewUrl: parsedValue
    }
  }

  const selectedFile = ref<FileUploadFields | null>(
    initializeSelectedFile(props.modelValue)
  )
  watch(
    () => props.modelValue,
    newVal => {
      if (!newVal) {
        selectedFile.value = null
        previewImage.value = null
        return
      }
      selectedFile.value = initializeSelectedFile(newVal)
    }
  )
  const isDragging = ref(false)
  const uploadProgress = ref(0)
  const showCropper = ref(false)
  const currentCropImage = ref<FileUploadFields | null>(null)
  const cropperRef = ref<InstanceType<typeof Cropper> | null>(null)
  const previewImage = ref<string | null>(null)
  const imageObject = ref()
  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
    isDragging.value = true
  }
  const handleDragLeave = () => {
    isDragging.value = false
  }
  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    isDragging.value = false
    const files = e.dataTransfer?.files
    if (files && files.length) {
      handleFile(files[0]!)
    }
  }
  const handleFileSelect = (e: Event) => {
    const target = e.target as HTMLInputElement
    const files = target.files
    if (files && files.length) {
      handleFile(files[0]!)
    }
  }
  const fileInput = ref<HTMLInputElement | null>(null)
  const handleFile = (file: File) => {
    if (file.type.startsWith('image/')) {
      const previewUrl = URL.createObjectURL(file)
      const fileData: FileUploadFields = {
        name: file.name,
        size: file.size,
        type: file.type,
        previewUrl
      }
      selectedFile.value = fileData
      currentCropImage.value = fileData
      showCropper.value = true
      emit('file-selected')

      if (fileInput.value) {
        fileInput.value.value = ''
      }
    }
  }
  const removeFile = async () => {
    if (imageObject.value) {
      try {
        await api.delete('/image/delete', {
          data: { name: imageObject.value }
        })
      } catch (error) {
        console.error('Error deleting image:', error)
      }
    }
    if (selectedFile.value?.previewUrl) {
      URL.revokeObjectURL(selectedFile.value.previewUrl)
    }
    selectedFile.value = null
    currentCropImage.value = null
    uploadProgress.value = 0
    imageObject.value = undefined
    previewImage.value = null
    showCropper.value = false
    emit('update:modelValue', null)
  }
  const crop = () => {
    const cropper = cropperRef.value
    if (cropper && currentCropImage.value) {
      const { canvas } = cropper.getResult()
      if (canvas) {
        canvas.toBlob(blob => {
          if (blob) {
            selectedFile.value!.croppedFile = new File(
              [blob],
              currentCropImage.value!.name,
              {
                type: currentCropImage.value!.type
              }
            )
            handleUpload()
          }
        }, currentCropImage.value!.type)
        showCropper.value = false
      }
    }
  }
  const cancelCrop = () => {
    showCropper.value = false
    removeFile()
    emit('upload-cancel')
  }
  const handleUpload = async () => {
    if (selectedFile.value?.croppedFile) {
      uploadProgress.value = 0
      const formData = new FormData()
      formData.append('image', selectedFile.value.croppedFile)
      formData.append('name', selectedFile.value.name)
      await api
        .post('/image/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: progressEvent => {
            if (progressEvent.total) {
              uploadProgress.value = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              )
            }
          }
        })
        .then(response => {
          imageObject.value = response.data.image
          const uploadedFileName = response.data.image
          emit('update:modelValue', uploadedFileName)
          emit('upload-success', { file: uploadedFileName, response })
          uploadProgress.value = 100
        })
        .catch(error => {
          uploadProgress.value = 0
          if (error.response?.data?.errors?.image) {
            const imageError = error.response.data.errors.image
            emit('error', Array.isArray(imageError) ? imageError[0] : imageError)
          } else if (error.response?.data?.message) {
            emit('error', error.response.data.message)
          } else {
            emit('error', 'Failed to upload image')
          }
          selectedFile.value = null
          currentCropImage.value = null
        })
    }
  }
  const handleDeleteImage = () => {
    const image = selectedFile.value?.name
    if (typeof image === 'object' || typeof image === 'string') {
      removeFile()
    }
    if (imageObject.value) {
      api
        .delete('/image/delete', {
          data: { name: imageObject.value }
        })
        .then(response => {
          removeFile()
        })
        .catch(error => {
          console.error('Delete error:', error)
        })
    }
  }
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }
</script>

<template>
  <div class="w-full md:w-[80vh] border p-4 rounded-md bg-white shadow-md">
    <div
      class="relative"
      @dragover.prevent="handleDragOver"
      @dragleave.prevent="handleDragLeave"
      @drop.prevent="handleDrop"
    >
      <div
        class="border-2 border-dashed rounded-lg p-12 text-center transition-colors duration-300"
        :class="[
          isDragging
            ? 'border-accent bg-green-50'
            : 'border-gray-300 bg-gray-50',
          selectedFile ? 'bg-green-50' : ''
        ]"
      >
        <div class="flex flex-col items-center justify-center">
          <Icon
            icon="ri:upload-cloud-2-line"
            class="w-12 h-12 text-primary-70 mb-2"
          />
          <span class="text-sm text-gray-600">
            {{
              selectedFile
                ? 'Image Selected'
                : 'Drag and drop or click to upload image'
            }}
          </span>
          <input
            ref="fileInput"
            type="file"
            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            @change="handleFileSelect"
            accept="image/*"
          />
        </div>
      </div>
    </div>
    <div v-if="selectedFile" class="mt-4 space-y-4">
      <div class="rounded-lg p-4 bg-gray-50 shadow-sm">
        <div
          v-if="selectedFile.previewUrl"
          class="flex items-center justify-between"
        >
          <div class="flex items-center space-x-3">
            <div
              v-if="selectedFile.type"
              class="w-16 h-16 rounded-md overflow-hidden flex items-center justify-center bg-white"
            >
              <img
                :src="selectedFile.previewUrl"
                :alt="selectedFile.name"
                class="w-full h-full object-cover"
              />
            </div>
            <div
              v-else
              class="w-16 h-16 rounded-md overflow-hidden flex items-center justify-center bg-white"
            >
              <Thumbnail
                v-if="typeof selectedFile.previewUrl === 'object'"
                :image="selectedFile.previewUrl"
              />
              <img
                v-else
                :src="'/images/' + selectedFile.previewUrl"
                :alt="selectedFile.name"
                class="w-full h-full object-cover"
              />
            </div>
            <div>
              <div
                v-if="typeof selectedFile.previewUrl === 'object'"
                class="text-sm font-medium text-gray-700"
              >
                {{ selectedFile.name['1200w'] }}
              </div>
              <div v-else class="text-sm font-medium text-gray-700">
                {{ selectedFile.name }}
              </div>
              <div v-if="selectedFile.type" class="text-xs text-gray-500">
                {{ formatFileSize(selectedFile.size) }}
              </div>
            </div>
          </div>
          <button
            @click="handleDeleteImage"
            type="button"
            class="text-red-500 hover:text-red-600 transition-colors duration-300"
          >
            <Icon icon="mdi-light:delete" class="w-5 h-5" />
          </button>
        </div>
        <div
          class="mt-2"
          v-if="
            uploadProgress > 0 &&
            uploadProgress < 100 &&
            selectedFile.croppedFile
          "
        >
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div
              class="bg-green-500 h-2 rounded-full transition-all duration-300"
              :style="{ width: `${uploadProgress}%` }"
            ></div>
          </div>
          <div class="text-right mt-1">
            <span class="text-xs text-gray-600">{{ uploadProgress }}%</span>
          </div>
        </div>
      </div>
    </div>
    <teleport to="body">
      <div
        v-if="showCropper"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]"
      >
        <div class="bg-white p-4 rounded-lg shadow-lg w-full md:w-[60rem]">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            <div class="w-full">
              <Heading4 class="mb-4 text-gray-800">Crop Image Tool</Heading4>
              <div class="border-2 rounded-lg overflow-hidden bg-gray-50">
                <Cropper
                  v-if="cropNormal"
                  ref="cropperRef"
                  :src="currentCropImage?.previewUrl"
                  @change="previewImage = $event.canvas.toDataURL()"
                  class="w-full h-[350px] md:h-[400px]"
                />
                <Cropper
                  v-if="cropSlideShow"
                  ref="cropperRef"
                  class="w-full max-2xl:h-96"
                  :src="currentCropImage?.previewUrl"
                  :stencil-props="{
                    movable: false,
                    resizable: false,
                    handlers: {},
                    aspectRatio: 1400 / 500
                  }"
                  :resize-image="{ adjustStencil: false }"
                  image-restriction="stencil"
                  @change="previewImage = $event.canvas.toDataURL()"
                >
                </Cropper>
                <Cropper
                  v-if="cropSquare"
                  class="h-[350px] md:h-[400px]"
                  ref="cropperRef"
                  :src="currentCropImage?.previewUrl"
                  :stencil-props="{
                    movable: false,
                    resizable: false,
                    handlers: {},
                    aspectRatio: 16 / 16
                  }"
                  :resize-image="{ adjustStencil: false }"
                  image-restriction="stencil"
                  @change="previewImage = $event.canvas.toDataURL()"
                >
                </Cropper>
              </div>
            </div>
            <div class="w-full">
              <Heading4 class="mb-4 text-black">Preview</Heading4>
              <div
                class="border-2 rounded-lg overflow-hidden bg-gray-50 h-[350px] md:h-[400px] flex items-center justify-center p-2"
              >
                <img
                  :src="previewImage ?? undefined"
                  :alt="currentCropImage?.name"
                  class="w-auto h-auto max-w-full max-h-full object-contain"
                />
              </div>
            </div>
          </div>
          <div class="mt-4 flex justify-end space-x-2">
            <button
              @click="cancelCrop"
              class="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors duration-300"
            >
              Cancel
            </button>
            <PrimaryButton
              @click="crop"
              label="Crop"
              type-btn="button"
              isIcon=""
            />
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<style scoped></style>
