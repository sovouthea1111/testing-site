<script setup lang="ts">
  import Heading4 from '~/components/typography/Heading4.vue'
  import InputLabel from '~/components/admin/InputLabel.vue'
  import UploadImage from '~/components/admin/UploadImage.vue'
  import { computed } from 'vue'
  import TextEditor from '~/components/admin/TextEditor.vue'

  interface MetaSEO {
    metaTitle: string
    metaDescription: string
    metaKeyword: string
    ogTitle: string
    ogDescription: string
    image: string
    alt?: string
  }

  const props = defineProps<{
    modelValue: MetaSEO
    errors?: {
      metaTitle?: string
      metaDescription?: string
      metaKeyword?: string
      ogTitle?: string
      ogDescription?: string
      image?: string
      alt?: string
    }
  }>()

  const emit = defineEmits(['update:modelValue', 'upload-start', 'upload-success', 'upload-cancel'])

  const onUploadStart = () => {
      emit('upload-start')
    }
    const onUploadSuccess = (payload: any) => {
      emit('upload-success', payload)
    }
    const onUploadCancel = () => {
      emit('upload-cancel')
    }
  const formSEO = computed({
    get: () => props.modelValue,
    set: value => emit('update:modelValue', value)
  })
</script>

<template>
  <div class="grid grid-cols-1">
    <div class="bg-gray-300 text-center p-1 rounded-md">
      <Heading4 css-wrapper="font-semibold">
        SEO ( Search Engine Optimization )
      </Heading4>
    </div>
    <div class="col-span-1 p-4 text-center">
      <div class="grid grid-cols-2 text-start gap-4">
        <div class="flex flex-col gap-4">
          <InputLabel
            v-model="formSEO.metaTitle"
            :error="props.errors?.metaTitle"
            name="metaTitle"
            label="Meta Title"
            placeholder="meta title"
          />
          <InputLabel
            v-model="formSEO.metaDescription"
            :error="props.errors?.metaDescription"
            name="metaDescription"
            label="Meta Description"
            placeholder="meta description"
          />
          <InputLabel
            v-model="formSEO.metaKeyword"
            :error="props.errors?.metaKeyword"
            name="metaKeyword"
            label="Meta Keyword"
            placeholder="Keyword,Keyword"
          />
          <InputLabel
            v-model="formSEO.ogTitle"
            :error="props.errors?.ogTitle"
            name="ogTitle"
            label="OG, TW Title"
            placeholder="og,tw title"
          />
          <InputLabel
            v-model="formSEO.alt"
            :error="props.errors?.alt"
            name="ogAlt"
            label="Image Alt"
            placeholder="image-alt"
          />
        </div>
        <div>
          <div class="col-span-1">
            <label class="mb-0.5 font-medium">Image</label>
            <div class="items-center flex-row justify-center w-full">
              <UploadImage  @file-selected="onUploadStart" @upload-success="onUploadSuccess" @upload-cancel="onUploadCancel" :crop-square="false" v-model="formSEO.image" />
              <small v-if="props.errors?.image" class="text-red-500 text-sm">{{
                props.errors?.image
              }}</small>
            </div>
          </div>
        </div>
      </div>
      <div class="col-span-2">
        <div class="mt-4 flex flex-col gap-0.5">
          <label for="ogDescription" class="mb-0.5 font-medium text-start"
            >OG, TW Description</label
          >
          <TextEditor
            v-model="formSEO.ogDescription"
            placeholder="write something..."
          />
          <span
            v-if="props.errors?.ogDescription"
            class="text-red-500 text-sm text-start"
            >{{ props.errors?.ogDescription }}</span
          >
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
