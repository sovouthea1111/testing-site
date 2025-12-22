import { countries } from 'countries-list'

const fetchCountries = async () => {
    const COUNTRY_KEY = 'countries_data'
    const THIRTY_ONE_DAYS = 31 * 24 * 60 * 60 * 1000 // 1 month in milliseconds
    const lastFetchStr = localStorage.getItem('lastFetch')
    const lastFetch = lastFetchStr ? parseInt(lastFetchStr, 10) : null
    const now = new Date().getTime()

    if (lastFetch && now - lastFetch <= THIRTY_ONE_DAYS) {
        const cachedData = localStorage.getItem(COUNTRY_KEY)
        if (cachedData) {
            try {
                return JSON.parse(cachedData)
            } catch (error) {
                console.error('Cache parsing error:', error)
                localStorage.removeItem(COUNTRY_KEY)
                localStorage.removeItem('lastFetch')
            }
        }
    }

    const countriesList = Object.entries(countries).map(([code, data]) => ({
        alpha2Code: code,
        name: data.name,
        nativeName: data.native,
        capital: data.capital,
        region: data.continent,
        subregion: (data as any).region,
        population: data.phone,
        languages: data.languages ? Object.values(data.languages) : [],
        currencies: data.currency ? [data.currency] : [],
        flag: `https://flagcdn.com/${code.toLowerCase()}.svg`
    }))

    localStorage.setItem(COUNTRY_KEY, JSON.stringify(countriesList))
    localStorage.setItem('lastFetch', now.toString())

    return countriesList
}

export default fetchCountries
