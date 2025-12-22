<template>
  <div :class="displayClass">
    <Editor
      :modelValue="content"
      :readonly="true"
      :pt="{
        toolbar: { style: 'display: none' }
      }"
    >
      <template #toolbar>
        <span></span>
      </template>
    </Editor>
    <button
      v-if="props.truncate"
      @click.stop="toggleTruncate"
      class="read-more-btn text-gray-600 text-sm mt-2 hover:underline focus:outline-none"
    >
      {{ !isTruncated ? "Show less" : "Read more" }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import Editor from 'primevue/editor';

const props = defineProps({
  content: {
    type: String,
    default: ""
  },
  truncate: {
    type: Boolean,
    default: false
  }
});

const isTruncated = ref(props.truncate);

const displayClass = computed(() => {
  return {
    'editor-display': true,
    'truncated': isTruncated.value
  };
});

function toggleTruncate() {
  isTruncated.value = !isTruncated.value;
}
</script>

<style scoped>
.editor-display.truncated :deep(.p-editor-content) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-height: 2.5em;
}

.read-more-btn {
  display: inline-block;
  cursor: pointer;
}

.editor-display :deep(.p-editor-toolbar) {
  display: none !important;
}

.editor-display :deep(.p-editor-content) {
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  min-height: auto !important;
}

.editor-display :deep(.p-editor-container) {
  border: none !important;
}

.editor-display :deep(.ql-editor ul) {
  list-style-type: disc !important;
  padding-left: 40px !important;
  margin: 1em 0 !important;
}

.editor-display :deep(.ql-editor ol) {
  list-style-type: decimal !important;
  padding-left: 40px !important;
  margin: 1em 0 !important;
}

.editor-display :deep(.ql-editor li) {
  margin-bottom: 0.5em !important;
}

.editor-display :deep(.ql-editor li:last-child) {
  margin-bottom: 0 !important;
}

.editor-display :deep(.ql-editor ul ul),
.editor-display :deep(.ql-editor ol ol),
.editor-display :deep(.ql-editor ul ol),
.editor-display :deep(.ql-editor ol ul) {
  margin-top: 0.5em !important;
  margin-bottom: 0 !important;
}

.editor-display :deep(.ql-editor ul ul) {
  list-style-type: circle !important;
}

.editor-display :deep(.ql-editor ul ul ul) {
  list-style-type: square !important;
}

.editor-display :deep(.ql-editor ol ol) {
  list-style-type: lower-alpha !important;
}

.editor-display :deep(.ql-editor ol ol ol) {
  list-style-type: lower-roman !important;
}
.editor-display :deep(.p-editor-content),
.editor-display :deep(.ql-editor),
.editor-display :deep(.ql-container),
.editor-display :deep(.p-editor-container) {
  background-color: transparent !important;
  background: transparent !important;
}

.editor-display :deep(.ql-editor:hover),
.editor-display :deep(.ql-editor:focus) {
  background-color: transparent !important;
  background: transparent !important;
}

.editor-display :deep(.ql-editor *) {
  background: inherit !important;
}
</style>