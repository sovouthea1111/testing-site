import type { UseFetchOptions } from '#app'

export const baseURL = 'https://testingacm.cbmedia-asia.com'

export const useApiService = () => {
  const config = useRuntimeConfig()
  const apiBaseURL = config.public?.apiBaseUrl || baseURL

  const fetch = <T>(url: string, options: UseFetchOptions<T> = {}) => {
    return useFetch<T>(url, {
      baseURL: apiBaseURL,
      ...options,
      onRequest() {
      },
      onResponseError({ response }: { response: any }) {
        console.error('API Error:', response.status, response.statusText)
      }
    } as any)
  }

  return {
    baseURL: apiBaseURL,
    fetch
  }
}

