import { useApiService } from './useApiService'

export interface Tab {
  title: string
  url: string
}

export interface HeroSection {
  id: number
  title: string
  image: any
  description?: string
}

export interface EnvironmentData {
  id: number
  title: string
  paragraph: string
  url: string
}

export interface EnvironmentApiResponse {
  data: EnvironmentData[]
  tab: Tab[]
  heroSection: HeroSection
}

export const useEnvironmentService = () => {
  const api = useApiService()

  const getEnvironmentData = () => {
    return api.fetch<EnvironmentApiResponse>('/api/certification/environment-management')
  }

  return {
    getEnvironmentData
  }
}

