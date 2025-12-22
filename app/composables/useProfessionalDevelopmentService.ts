import { useApiService } from './useApiService'
import type { EnvironmentApiResponse } from './useEnvironmentService'

export const useProfessionalDevelopmentService = () => {
  const api = useApiService()

  const getProfessionalDevelopmentData = () => {
    return api.fetch<EnvironmentApiResponse>('/api/certification/professional-development')
  }

  return {
    getProfessionalDevelopmentData
  }
}

