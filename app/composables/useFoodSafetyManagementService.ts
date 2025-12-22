import { useApiService } from './useApiService'
import type { EnvironmentApiResponse } from './useEnvironmentService'

export const useFoodSafetyManagementService = () => {
  const api = useApiService()

  const getFoodSafetyManagementData = () => {
    return api.fetch<EnvironmentApiResponse>('/api/certification/food-safety-management')
  }

  return {
    getFoodSafetyManagementData
  }
}
