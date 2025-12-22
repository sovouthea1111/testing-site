import { baseURL } from './useApiService'

export const useImageUrl = () => {
  const getUploadImageUrl = (path: string) => {
    return `${baseURL}/uploads/${path}`
  }

  const getStaticImageUrl = (path: string) => {
    return `${baseURL}/images/${path}`
  }

  return {
    getUploadImageUrl,
    getStaticImageUrl
  }
}

