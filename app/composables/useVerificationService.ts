import { useApiService } from './useApiService'

export interface VerifyCertificatePayload {
  certificateNumber: string
  country: any
}

export const useVerificationService = () => {
  const api = useApiService()

  const verifyCertificate = (payload: VerifyCertificatePayload) => {
    return api.fetch('/api/verify-certificate', {
      method: 'POST',
      body: payload
    })
  }

  return {
    verifyCertificate
  }
}

