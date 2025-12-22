<script setup lang="ts">
const props = defineProps<{
  placeholder?: string
  name?: string
  type?: string
  rows?: string | number
  isTextArea?: boolean
  modelValue?: string | number
  error?: string
  required?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const updateValue = (event: Event) => {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="flex flex-col gap-0.5">
    <input
      v-if="!props.isTextArea"
      :type="props.type || 'text'"
      :name="props.name"
      :id="props.name"
      :value="props.modelValue"
      @input="updateValue"
      class="shadow-sm max-sm:p-2.5 bg-gray-50 border transition-all border-black-30 rounded-lg focus:ring-0 focus:border-primary block w-full px-5 py-2 placeholder:text-black-70"
      :placeholder="props.placeholder"
      :required="props.required"
    />
    <textarea
      v-else
      :rows="props.rows || 4"
      :name="props.name"
      :id="props.name"
      :value="props.modelValue"
      @input="updateValue"
      class="shadow-sm bg-gray-50 border transition-all border-black-30 rounded-lg focus:ring-0 focus:border-primary block w-full px-5 py-2 text-m-p-s md:text-d-p-s text-neutral placeholder:text-m-p-s md:placeholder:text-d-p-s placeholder:text-black-30"
      :placeholder="props.placeholder"
      :required="props.required"
    ></textarea>
    <span v-if="props.error" class="text-red-600 text-sm">{{
      props.error
    }}</span>
  </div>
</template>

