<script setup lang="ts">
import MultiSelect from 'primevue/multiselect'
import CountryFlag from './CountryFlag.vue'
import { onMounted, ref, watch } from 'vue'
import { useCountryService } from '~/composables/useCountryService'
import type { Country } from '~/composables/useCountryService'

interface SelectedCity {
  labelValue: string
}

const props = defineProps<{
  selectedCities?: SelectedCity[] | Country[]
  error?: string
}>()

const emit = defineEmits(['update:selectedCities'])

const selectedCities = ref<Country[]>([])
const countries = ref<Country[]>([])
const { fetchCountries } = useCountryService()

// Set initial selection when countries are loaded
watch(
  countries,
  (newCountries) => {
    if (newCountries && props.selectedCities?.length) {
      // This logic handles the legacy format where selectedCities might be an array of objects with labelValue
      // Adjust based on how v-model works in the parent
      const initialSelection = props.selectedCities[0]
      const countryName = (initialSelection as any).name || (initialSelection as any).labelValue

      const countryToSelect = newCountries.find(
        (country: Country) => country.name === countryName
      )
      if (countryToSelect) {
        selectedCities.value = [countryToSelect]
      }
    }
  },
  { immediate: true }
)

// Watch for changes in selectedCities and emit to parent
watch(
  selectedCities,
  (newValue) => {
    const transformedCountries = newValue.map((country: Country) => ({
      name: country.name,
      code: country.alpha2Code,
      flag: country.flag
    }))
    emit('update:selectedCities', transformedCountries)
  },
  { deep: true }
)

onMounted(async () => {
  try {
    const data = await fetchCountries()
    if (data) {
      countries.value = data.map((country: any) => ({
        name: country.name.common || 'Unknown',
        alpha2Code: country.cca2 || 'N/A',
        flag: country.flags?.svg || ''
      })).sort((a: any, b: any) => a.name.localeCompare(b.name))
    }
  } catch (err) {
    console.error('Error fetching countries:', err)
  }
})
</script>

<template>
  <div class="flex flex-col">
    <label for="country">Select Country</label>
    <MultiSelect
      id="country"
      v-model="selectedCities"
      :selectionLimit="1"
      :options="countries"
      optionLabel="name"
      placeholder="Select Countries"
      filter
      display="chip"
      :class="['w-full', { 'border-red-500': error }]"
      :pt="{
        root: {
          class:
            'w-full hover:ring-blue-500 rounded-md transition-colors duration-200 focus-within:outline-0 focus-within:ring-blue-500 focus-within:border-blue-500 bg-white border border-gray-300 p-1'
        },
        filterInput: {
          class:
            'w-full focus:ring-blue-500 focus:outline-blue-500 focus:border-blue-500'
        }
      }"
    >
      <template #option="slotProps">
        <div class="flex items-center space-x-2">
          <CountryFlag
            :country-code="slotProps.option.alpha2Code"
            :country-name="slotProps.option.name"
            size="medium"
          />
          <div>{{ slotProps.option.name }}</div>
        </div>
      </template>
    </MultiSelect>
    <small v-if="error" class="text-red-500 text-sm mt-1">{{ error }}</small>
  </div>
</template>

