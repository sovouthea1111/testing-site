<script lang="ts">
  import { defineComponent, ref, computed, watch } from 'vue'
  import Dropdown from 'primevue/dropdown'

  export default defineComponent({
    name: 'MonthYearFilters',
    components: {
      Dropdown
    },
    props: {
      selectedYear: {
        type: Number,
        required: true
      },
      selectedMonth: {
        type: String,
        required: true
      },
      showFilters: {
        type: Boolean,
        default: false
      },
      loading: {
        type: Boolean,
        default: false
      }
    },
    emits: ['update:selectedYear', 'update:selectedMonth'],
    setup(props, { emit }) {
      // Create reactive refs that sync with props
      const selectedYear = ref(props.selectedYear)
      const selectedMonth = ref(props.selectedMonth)

      // Watch for external changes to props
      watch(
        () => props.selectedYear,
        newValue => {
          selectedYear.value = newValue
        }
      )

      watch(
        () => props.selectedMonth,
        newValue => {
          selectedMonth.value = newValue
        }
      )

      // Watch for internal changes and emit them
      watch(selectedYear, newValue => {
        emit('update:selectedYear', newValue)
      })

      watch(selectedMonth, newValue => {
        emit('update:selectedMonth', newValue)
      })

      // Generate year options (current year + 5 years back + 2 years forward)
      const yearOptions = computed(() => {
        const currentYear = new Date().getFullYear()
        const years = []
        for (let i = currentYear - 5; i <= currentYear + 2; i++) {
          years.push({ label: i.toString(), value: i })
        }
        return years
      })

      // Generate month options with "All Months" option
      const monthOptions = computed(() => {
        const months = [
          { label: 'All Months', value: '' },  // ✅ Added "All Months" option
          { label: 'January', value: '01' },
          { label: 'February', value: '02' },
          { label: 'March', value: '03' },
          { label: 'April', value: '04' },
          { label: 'May', value: '05' },
          { label: 'June', value: '06' },
          { label: 'July', value: '07' },
          { label: 'August', value: '08' },
          { label: 'September', value: '09' },
          { label: 'October', value: '10' },
          { label: 'November', value: '11' },
          { label: 'December', value: '12' }
        ]
        return months
      })

      return {
        selectedYear,
        selectedMonth,
        yearOptions,
        monthOptions
      }
    }
  })
</script>

<template>
  <div v-if="showFilters" class="ml-4 flex items-center gap-4">
    <!-- Year Dropdown -->
    <div class="flex items-center">
      <label class="text-sm font-medium text-gray-700 mr-2">Year:</label>
      <Dropdown
        v-model="selectedYear"
        :options="yearOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Select Year"
        :disabled="loading"
        class="w-34"
      />
    </div>

    <!-- Month Dropdown -->
    <div class="flex flex-col">
      <div class="flex items-center">
        <label class="text-sm font-medium text-gray-700 mr-2">Month:</label>
        <Dropdown
          v-model="selectedMonth"
          :options="monthOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Select Month (or All Months)"
          :disabled="loading"
          class="w-40"
        />
      </div>
    </div>
  </div>
</template>