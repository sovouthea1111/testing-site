import { useApiService } from './useApiService'

interface HeroSection {
  title: string
  image: any
}

interface AboutData {
  id: number
  title: string
  description: string
  image: string
  urlSection: string
}

interface AboutApiResponse {
  heroSection: HeroSection
  data: AboutData[]
  tab: string[]
}

export const useAboutService = () => {
  const api = useApiService()

  const getAboutUs = () => {
    return api.fetch<AboutApiResponse>('/api/about-us', {
      transform: (response) => {
        // Fix undefined tags in description
        if (response.data && Array.isArray(response.data)) {
          response.data.forEach((item) => {
            if (item.description) {
              item.description = item.description.replace(/<\/?undefined>/g, '')
            }
          })
        }

        return response
      }
    })
  }

  return {
    getAboutUs
  }
}

