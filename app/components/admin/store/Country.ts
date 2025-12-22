import axios from "axios";

export interface CompanyFields {
    companyName: string
    scheme: string
    scope: string
    certificatePage: number
    countryName: Array<{
      label: string
      flag: {
        png: string
      }
    }>
    address: Array<{
      name: string
    }>
  }

const COUNTRY_API = 'https://restcountries.com/v2/all'
const COUNTRY_KEY = 'countries_data'
const THIRTY_ONE_DAYS = 31 * 24 * 60 * 60 * 1000 // 1 month in milliseconds
const ETAG_KEY = 'countries_etag'

const CountryService = async (): Promise<CompanyFields[]> => {
    const cachedData = localStorage.getItem(COUNTRY_KEY)
    const lastFetch = localStorage.getItem('lastFetch')
    const lastEtag = localStorage.getItem(ETAG_KEY)
    const now = new Date().getTime()

    // Return cached data if it exists and is not expired
    if (cachedData && lastFetch && now - Number(lastFetch) <= THIRTY_ONE_DAYS) {
        try {
            return JSON.parse(cachedData)
        } catch (error) {
            console.error('Cache parsing error:', error)
            localStorage.removeItem(COUNTRY_KEY)
            localStorage.removeItem('lastFetch')
            localStorage.removeItem(ETAG_KEY)
        }
    }

    // If cache exists but is expired, use it as fallback
    let cachedCountries = cachedData ? JSON.parse(cachedData) : []

    try {
        const response = await axios.get(COUNTRY_API, {
            headers: {
                'Accept': 'application/json',
                'If-None-Match': lastEtag || ''
            },
        })

        // If we get new data (status 200)
        if (response.status === 200 && response.data.length > 0) {
            localStorage.setItem(COUNTRY_KEY, JSON.stringify(response.data))
            localStorage.setItem('lastFetch', now.toString())
            if (response.headers.etag) {
                localStorage.setItem(ETAG_KEY, response.headers.etag)
            }
            return response.data
        }

        return cachedCountries
    } catch (error: unknown) {
        // If status is 304 (Not Modified), return cached data
        if (error && typeof error === 'object' && 'response' in error &&
            error.response && typeof error.response === 'object' &&
            'status' in error.response && error.response.status === 304) {
            return cachedCountries
        }
        console.error('Main API Error:', error)
        return cachedCountries
    }
}

export default CountryService
