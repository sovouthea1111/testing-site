<template>
  <div>
    <VueDatePicker
      v-model="selectedDate"
      :teleport="true"
      :enable-time-picker="false"
      @update:model-value="onDateChange"
      :month-picker="true"
      :placeholder="placeholder"
    />
  </div>
</template>

<script>
  import VueDatePicker from '@vuepic/vue-datepicker'
  import '@vuepic/vue-datepicker/dist/main.css'

  export default {
    components: {
      VueDatePicker
    },
    props: {
      placeholder: {
        type: String,
        default: 'Select Monthly'
      }
    },
    data() {
      return {
        selectedDate: null
      }
    },
    methods: {
      onDateChange(date) {
        if (!date) {
          this.$emit('date-selected', null)
          return
        }
        const formattedDate = new Date(
          date.year,
          date.month + 1,
          1
        ).toISOString()
        this.$emit('date-selected', formattedDate)
      }
    }
  }
</script>