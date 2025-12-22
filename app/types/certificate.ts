export interface Certificate {
    id: number
    certificate_number: string
    company_id: number
    expiry_date: string | null
    registration_date: string | null
    created_at?: string
    updated_at?: string
}

export interface CertificateForm {
    certificate_number: string
    expire_date: Date | null
    registration_date: Date | null
}

export interface CertificatePayload {
    certificate_number: string
    company_id: number
    expiry_date: string | null
    registration_date: string | null
}