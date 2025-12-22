import { useApiService } from './useApiService'

export interface RecruitmentLocation {
  name: string
  jobs: string[]
}

export interface RecruitmentData {
  title: string
  description: string
  locations?: RecruitmentLocation[]
}

export interface RecruitmentHeroSection {
  id: number
  title: string
  image: Record<string, string>
  categories: any[]
}

export interface RecruitmentApiResponse {
  data: RecruitmentData
  heroSection: RecruitmentHeroSection
}

export const useRecruitmentService = () => {
  const api = useApiService()

  const getRecruitmentData = () => {
    return api.fetch<RecruitmentApiResponse>('/api/new-recruitment')
  }

  return {
    getRecruitmentData
  }
}

