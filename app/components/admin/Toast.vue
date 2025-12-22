<script lang="ts">
  import { Icon } from '@iconify/vue'
  import { defineComponent } from 'vue'
  export default defineComponent({
    components: {
      Icon
    },
    props: {
      message: {
        type: String,
        default: 'Default toast message'
      },
      type: {
        type: String,
        default: 'success'
      },
      duration: {
        type: Number,
        default: 3000
      }
    },
    emits: ['close'],
    data() {
      return {
        show: false
      }
    },
    mounted() {
      this.show = true
      setTimeout(() => {
        this.show = false
        setTimeout(() => {
          this.$emit('close')
        }, 500)
      }, this.duration)
    }
  })
</script>
<template>
  <div
    class="fixed bottom-5 right-5 z-50 transition-all duration-500 ease-in-out"
    :class="{
      'opacity-100 translate-y-0': show,
      'opacity-0 translate-y-4 pointer-events-none': !show
    }"
  >
    <!-- Success Toast -->
    <div v-if="type === 'success'" class="mb-3">
      <div class="bg-gradient-to-r from-green-50 to-green-100 border-l-4 border-green-500 rounded-lg shadow-lg p-4 min-w-80">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <Icon icon="mdi:check-circle" class="w-6 h-6 text-green-500" />
          </div>
          <div class="ml-3">
            <p class="text-sm font-medium text-green-800">{{ message }}</p>
          </div>
          <div class="ml-auto pl-3">
            <button
              @click="show = false; $emit('close')"
              class="inline-flex text-green-400 hover:text-green-600 focus:outline-none focus:text-green-600 transition-colors duration-200"
            >
              <Icon icon="mdi:close" class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Warning Toast -->
    <div v-if="type === 'warning'" class="mb-3">
      <div class="bg-gradient-to-r from-amber-50 to-amber-100 border-l-4 border-amber-500 rounded-lg shadow-lg p-4 min-w-80">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <Icon icon="mdi:alert-circle" class="w-6 h-6 text-amber-500" />
          </div>
          <div class="ml-3">
            <p class="text-sm font-medium text-amber-800">{{ message }}</p>
          </div>
          <div class="ml-auto pl-3">
            <button
              @click="show = false; $emit('close')"
              class="inline-flex text-amber-400 hover:text-amber-600 focus:outline-none focus:text-amber-600 transition-colors duration-200"
            >
              <Icon icon="mdi:close" class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Danger/Error Toast -->
    <div v-if="type === 'danger' || type === 'error'" class="mb-3">
      <div class="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 rounded-lg shadow-lg p-4 min-w-80">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <Icon icon="mdi:close-circle" class="w-6 h-6 text-red-500" />
          </div>
          <div class="ml-3">
            <p class="text-sm font-medium text-red-800">{{ message }}</p>
          </div>
          <div class="ml-auto pl-3">
            <button
              @click="show = false; $emit('close')"
              class="inline-flex text-red-400 hover:text-red-600 focus:outline-none focus:text-red-600 transition-colors duration-200"
            >
              <Icon icon="mdi:close" class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Custom animations and hover effects */
.shadow-lg {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

.shadow-lg:hover {
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  transform: translateY(-1px);
}

/* Smooth transitions for all interactive elements */
* {
  transition: all 0.2s ease-in-out;
}
</style>