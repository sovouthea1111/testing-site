/**
 * Utility functions for notification system
 */

/**
 * Generate URL for viewing a specific certificate in the verification page
 * @param certificate_number - Certificate number to filter by
 * @returns URL string for certificate verification page with filter
 */
export function generateCertificateViewUrl(certificate_number: string, baseUrl: string = '/admin/cert-verification'): string {
  const params = new URLSearchParams({
    'filter[certificate_number]': certificate_number,
    'filter_type[certificate_number]': '*',
    'page': '1',
    'per_page': '10',
    'sort_field': 'certificate_number',
    'sort_direction': 'asc'
  })

  return `${baseUrl}?${params.toString()}`
}

/**
 * Navigate to certificate verification page with specific certificate filter
 * @param certificate_number - Certificate number to filter by
 * @param baseUrl - Base URL for the certificate page (default: /admin/cert-verification)
 */
export function viewCertificate(certificate_number: string, baseUrl?: string) {
  const url = generateCertificateViewUrl(certificate_number, baseUrl)
  return navigateTo(url)
}

/**
 * Generate URL for viewing a specific company
 * @param companyName - Company name to filter by
 * @param baseUrl - Base URL for the company page (default: /admin/company)
 * @returns URL string for company page with filter
 */
export function generateCompanyViewUrl(company_name: string, baseUrl: string = '/admin/company'): string {
  const params = new URLSearchParams({
    'name': company_name
  })

  return `${baseUrl}?${params.toString()}`
}

/**
 * Navigate to company page with specific company filter
 * @param company_name - Company name to filter by
 * @param baseUrl - Base URL for the company page (default: /admin/company)
 */
export function viewCompany(company_name: string, baseUrl?: string) {
  const url = generateCompanyViewUrl(company_name, baseUrl)
  return navigateTo(url)
}