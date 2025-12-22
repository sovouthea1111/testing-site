import { useApiService } from './useApiService'

export interface CertificateData {
  id: number
  image: string
  header: string
  url: string
}

export interface CertificateApiResponse {
  status: boolean
  data: CertificateData[]
}

export const useCertificateService = () => {
  const api = useApiService()

  const getCertificates = () => {
    return api.fetch<CertificateApiResponse>('/api/list-certificate')
  }

  return {
    getCertificates
  }
}

