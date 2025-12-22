<script setup lang="ts">
  import { ref } from 'vue'
  import { Button } from 'primevue'
  import { Icon } from '@iconify/vue'
  import { onMounted, onUnmounted } from 'vue'

  const props = defineProps({
    disabled: {
      type: Boolean,
      default: true
    },
    showExcel: {
      type: Boolean,
      default: false
    }
  })

  const showDropdown = ref(false)
  const emit = defineEmits(['export-excel', 'delete-all'])

  const toggleDropdown = () => {
    if (props.disabled) return
    showDropdown.value = !showDropdown.value
  }

  const handleExcelExport = () => {
    if (props.disabled) return
    emit('export-excel')
    showDropdown.value = false
  }

  const handleDeleteAll = () => {
    if (props.disabled) return
    emit('delete-all')
    showDropdown.value = false
  }
  const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as HTMLElement
    if (!target.closest('.dropdown-container')) {
      showDropdown.value = false
    }
  }
  onMounted(() => {
    document.addEventListener('click', handleClickOutside)
  })
  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
  })
</script>

<template>
  <div class="dropdown-container relative">
    <Button
      :disabled="disabled"
      class="flex items-center gap-2 px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500"
      :class="{
        'opacity-50 cursor-not-allowed': disabled,
        'hover:bg-gray-100': !disabled
      }"
      @click="toggleDropdown"
    >
      <i class="pi pi-cog"></i>
      <span>Actions</span>
    </Button>

    <div
      v-if="showDropdown"
      class="absolute z-50 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5"
    >
      <div class="py-1">
        <template v-if="showExcel">
          <div class="px-4 py-2 text-sm font-medium text-gray-900">Exports</div>
          <button
            class="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            @click="handleExcelExport"
          >
            <Icon icon="prime:list" width="24" height="24" class="mr-2" />
            <span>Excel export</span>
          </button>
        </template>
        <div class="px-4 py-2 text-sm font-medium text-gray-900">
          Bulk Actions
        </div>
        <button
          class="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          @click="handleDeleteAll"
        >
          <Icon
            icon="covid:transmission-virus-trash-bin"
            width="18"
            height="18"
            class="mr-2"
          />
          Delete
        </button>
      </div>
    </div>
  </div>
</template>
