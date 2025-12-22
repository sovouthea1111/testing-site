import { useApiService } from './useApiService'

export interface Country {
  name: string
  alpha2Code: string
  flag?: string
  [key: string]: any
}

export const useCountryService = () => {
  const api = useApiService()

  const fetchCountries = async () => {
    try {
      // Using v3.1 which is the latest stable version
      const response = await fetch('https://restcountries.com/v3.1/all?fields=name,cca2,flags')
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error fetching countries:', error)
      return []
    }
  }

  return {
    fetchCountries
  }
}

