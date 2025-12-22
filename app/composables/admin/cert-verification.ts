import api from "~/composables/admin/api";

const prefix = '/certificate';

export const allCertificates = (
    page: number = 1,
    perPage: number = 10,
    search: string = '',
    filters: Record<string, string> = {}
) => {
    const query = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString()
    })
    if (search) {
        query.append('search', search)
    }
    Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            query.append(key, String(value))
        }
    })
    return api.get(`${prefix}/list?${query.toString()}`).then(res => res.data);
};
export const createCertificate = (data: any) => api.post(prefix + '/store', data).then(res => res.data);

export const updateCertificate = (certificate: string | number, data: any) => api.patch(`${prefix}/${certificate}`, data).then(res => res.data);

export const deleteCertificate = (certificate: any) => api.delete(`${prefix}/${certificate}`).then(res => res.data);
