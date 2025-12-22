<script setup lang="ts">
  import Editor from 'primevue/editor'
  import { ref, watch } from 'vue'
  import Tooltip from 'primevue/tooltip'

  const vTooltip = Tooltip

  const props = defineProps<{
    modelValue?: string | null
    placeholder?: string
  }>()

  const emit = defineEmits(['update:modelValue'])

  const text = ref<string>(
    props.modelValue === undefined || props.modelValue === null
      ? ''
      : props.modelValue
  )

  watch(
    () => props.modelValue,
    newValue => {
      const updatedValue =
        newValue === undefined || newValue === null ? '' : newValue
      if (updatedValue !== text.value) {
        text.value = updatedValue
      }
    }
  )

  const onTextChange = (event: { htmlValue: string }) => {
    emit('update:modelValue', event.htmlValue)
  }
</script>

<template>
  <Editor
    name="ogDescription"
    v-model="text"
    @text-change="onTextChange"
    editorStyle="height: 320px"
    :placeholder="props.placeholder"
    class="text-editor text-start"
  >
    <template #toolbar>
      <span class="ql-formats">
        <select class="ql-header">
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="3">Heading 3</option>
          <option value="4">Heading 4</option>
          <option selected value="">Normal</option>
        </select>
      </span>
      <span class="ql-formats">
        <button
          :data-tooltip="'Bold'"
          class="ql-bold"
          v-tooltip.bottom="'Bold'"
        ></button>
        <button
          :data-tooltip="'Italic'"
          class="ql-italic"
          v-tooltip.bottom="'Italic'"
        ></button>
        <button
          :data-tooltip="'Underline'"
          class="ql-underline"
          v-tooltip.bottom="'Underline'"
        ></button>
        <button
          :data-tooltip="'Strikethrough'"
          class="ql-strike"
          v-tooltip.bottom="'Strikethrough'"
        ></button>
      </span>
      <span class="ql-formats">
        <select class="ql-color" v-tooltip.bottom="'Text Color'"></select>
        <select
          class="ql-background"
          v-tooltip.bottom="'Background Color'"
        ></select>
      </span>
      <span class="ql-formats">
        <button
          class="ql-align"
          value=""
          v-tooltip.bottom="'Align Left'"
        ></button>
        <button
          class="ql-align"
          value="center"
          v-tooltip.bottom="'Align Center'"
        ></button>
        <button
          class="ql-align"
          value="right"
          v-tooltip.bottom="'Align Right'"
        ></button>
        <button
          class="ql-align"
          value="justify"
          v-tooltip.bottom="'Align Justify'"
        ></button>
      </span>
      <span class="ql-formats">
        <button
          class="ql-list"
          value="ordered"
          v-tooltip.bottom="'Ordered List'"
        ></button>
        <button
          class="ql-list"
          value="bullet"
          v-tooltip.bottom="'Unordered List'"
        ></button>
      </span>
      <span class="ql-formats">
        <button class="ql-link" v-tooltip.bottom="'Insert Link'"></button>
        <button class="ql-image" v-tooltip.bottom="'Insert Image'"></button>
        <button class="ql-code-block" v-tooltip.bottom="'Code Block'"></button>
      </span>
      <span class="ql-formats">
        <button class="ql-clean" v-tooltip.bottom="'Clear Formatting'"></button>
      </span>
    </template>
  </Editor>
</template>

<style scoped>
  .text-editor :deep(.ql-toolbar) {
    border-top-left-radius: 4px;
    border-top-right-radius: 4px;
  }

  .text-editor :deep(.ql-container) {
    border-bottom-left-radius: 4px;
    border-bottom-right-radius: 4px;
  }
  .text-editor :deep(.ql-editor.ql-blank::before) {
    @apply text-gray-400 dark:text-gray-500;
  }
</style>
