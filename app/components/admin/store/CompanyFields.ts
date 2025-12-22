export interface Country {
  value: string
  labelValue: string
  flag: {
    png: string
    svg: string
  }
}

export interface CompanyFields {
  companyName?: string
  scheme?: string
  scope?: string
  certificatePage: number
  countryName?: Country[]
  address?: any
}
