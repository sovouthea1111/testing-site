import { useApiService } from './useApiService'
import type { EnvironmentApiResponse } from './useEnvironmentService'

export const useOccupationSafetyService = () => {
  const api = useApiService()

  const getOccupationSafetyData = () => {
    return api.fetch<EnvironmentApiResponse>('/api/certification/occupation-safety-management')
  }

  return {
    getOccupationSafetyData
  }
}

