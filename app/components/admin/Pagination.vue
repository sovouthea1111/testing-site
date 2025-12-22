<script setup lang="ts">
  import Paginator from 'primevue/paginator'

  const emit = defineEmits(['page'])

  const props = defineProps({
    rows: { type: Number, default: 10 },
    totalRecords: { type: Number, default: 10 },
    rowsPerPageOptions: {
      type: Array as () => number[],
      default: () => [10, 20, 30]
    },
    cssPaginator: { type: String, default: 'w-full rounded-none bg-white' },
    totalPages: { type: Number, default: 1 },
    currentPage: { type: Number, default: 1 },
    url: { type: String, default: '' },
    reloadData: { type: String, default: '' }
  })

  const onPageChange = (event: any) => {
    const page = event.page + 1
    emit('page', page, event.rows)
  }

  const onRowsPerPageChange = (event: any) => {
    emit('page', 1, event.rows)
  }
</script>

<template>
  <Paginator
    :class="props.cssPaginator"
    :rows="props.rows"
    :totalRecords="props.totalRecords"
    :rowsPerPageOptions="props.rowsPerPageOptions"
    :first="(props.currentPage - 1) * props.rows"
    @page="onPageChange"
    @rows-per-page-change="onRowsPerPageChange"
  >
    <template #start="slotProps">
      <p>Page: {{ slotProps.state.page + 1 }} of {{ props.totalPages }}</p>
    </template>
  </Paginator>
</template>

<style>
  .p-paginator-page-selected {
    @apply bg-gray-300 !important;
    @apply text-gray-700 !important;
  }
</style>
