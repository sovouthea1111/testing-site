import { useApiService } from './useApiService'
import type { EnvironmentApiResponse } from './useEnvironmentService'

export const useInfoSecurityManagementService = () => {
  const api = useApiService()

  const getInfoSecurityManagementData = () => {
    return api.fetch<EnvironmentApiResponse>('/api/certification/info-security-management')
  }

  return {
    getInfoSecurityManagementData
  }
}
