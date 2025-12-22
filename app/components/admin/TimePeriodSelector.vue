<script lang="ts">
import { defineComponent, ref, watch } from 'vue'

export type TimePeriod = 'lastMonth' | 'currentMonth' | 'upcoming'

export default defineComponent({
  name: 'TimePeriodSelector',
  props: {
    modelValue: {
      type: String as () => TimePeriod,
      default: 'currentMonth'
    },
    showMonthYearFilters: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue', 'periodChange', 'monthChange'],
  setup(props, { emit }) {
    const selectedPeriod = ref<TimePeriod>(props.modelValue)

    watch(() => props.modelValue, (newValue) => {
      selectedPeriod.value = newValue
    })

    watch(selectedPeriod, (newValue) => {
      emit('update:modelValue', newValue)
    })

    const onPeriodChange = (period: TimePeriod) => {
      selectedPeriod.value = period
      emit('periodChange', period)
      const calculatedMonth = calculateMonthForPeriod(period)
      emit('monthChange', calculatedMonth)
    }

    const calculateMonthForPeriod = (period: TimePeriod): string => {
      if (period === 'lastMonth') {
        // Set to last month (August for September)
        const lastMonth = new Date()
        lastMonth.setMonth(lastMonth.getMonth() - 1)
        return lastMonth.toISOString().slice(5, 7) // MM format
      } else if (period === 'currentMonth') {
        // Set to current month (September)
        return new Date().toISOString().slice(5, 7)
      } else if (period === 'upcoming') {
        // Set to next month (October for September)
        const nextMonth = new Date()
        nextMonth.setMonth(nextMonth.getMonth() + 1)
        return nextMonth.toISOString().slice(5, 7)
      }
      return new Date().toISOString().slice(5, 7)
    }

    return {
      selectedPeriod,
      onPeriodChange,
      calculateMonthForPeriod
    }
  }
})
</script>

<template>
  <div class="flex items-center">
    <div class="bg-gray-100 rounded-lg p-1 flex">
                   <button
               @click="onPeriodChange('lastMonth')"
               :disabled="loading"
               :class="[
                 'px-4 py-2 text-sm font-medium rounded-md transition-colors relative',
                 selectedPeriod === 'lastMonth'
                   ? 'bg-white text-gray-700 shadow-sm'
                   : 'text-gray-500 hover:text-gray-700',
                 loading ? 'opacity-75 cursor-not-allowed' : ''
               ]"
             >
               <span v-if="loading && selectedPeriod === 'lastMonth'" class="absolute inset-0 flex items-center justify-center">
                 <span class="inline-block animate-spin text-blue-600">⟳</span>
               </span>
               <span :class="{ 'opacity-0': loading && selectedPeriod === 'lastMonth' }">Last Month</span>
             </button>
                   <button
               @click="onPeriodChange('currentMonth')"
               :disabled="loading"
               :class="[
                 'px-4 py-2 text-sm font-medium rounded-md transition-colors relative',
                 selectedPeriod === 'currentMonth'
                   ? 'bg-white text-gray-700 shadow-sm'
                   : 'text-gray-500 hover:text-gray-700',
                 loading ? 'opacity-75 cursor-not-allowed' : ''
               ]"
             >
               <span v-if="loading && selectedPeriod === 'currentMonth'" class="absolute inset-0 flex items-center justify-center">
                 <span class="inline-block animate-spin text-blue-600">⟳</span>
               </span>
               <span :class="{ 'opacity-0': loading && selectedPeriod === 'currentMonth' }">Current Month</span>
             </button>
                   <button
               @click="onPeriodChange('upcoming')"
               :disabled="loading"
               :class="[
                 'px-4 py-2 text-sm font-medium rounded-md transition-colors relative',
                 selectedPeriod === 'upcoming'
                   ? 'bg-white text-gray-700 shadow-sm'
                   : 'text-gray-500 hover:text-gray-700',
                 loading ? 'opacity-75 cursor-not-allowed' : ''
               ]"
             >
               <span v-if="loading && selectedPeriod === 'upcoming'" class="absolute inset-0 flex items-center justify-center">
                 <span class="inline-block animate-spin text-blue-600">⟳</span>
               </span>
               <span :class="{ 'opacity-0': loading && selectedPeriod === 'upcoming' }">Upcoming</span>
             </button>
    </div>
  </div>
</template>