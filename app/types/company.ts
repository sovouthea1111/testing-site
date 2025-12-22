export interface Country {
    id: number
    name: string
    code?: string
    flag?: string
}

export interface Company {
    company_name?: string
    scheme?: string
    scope?: string
    country_name?: Country[]
    address?: any
}