import { useApiService } from './useApiService'
import type { EnvironmentApiResponse } from './useEnvironmentService'

export const useQualityManagementService = () => {
  const api = useApiService()

  const getQualityManagementData = () => {
    return api.fetch<EnvironmentApiResponse>('/api/certification/quality-management')
  }

  return {
    getQualityManagementData
  }
}

