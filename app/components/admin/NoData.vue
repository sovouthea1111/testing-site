<script lang="ts">
  import { Icon } from '@iconify/vue'

  import { defineComponent } from 'vue'
  export default defineComponent({
    components: {
      Icon
    },
    props: {
      message: { type: String, default: 'No data found' }
    }
  })
</script>
<template>
  <div
    class="w-full h-96 flex flex-col text-primary justify-center items-center"
  >
    <Icon icon="tabler:mood-empty" width="100" />
    <h3>{{ message }}</h3>
  </div>
</template>