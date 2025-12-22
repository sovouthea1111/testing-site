import api from "~/composables/admin/api";

const prefix = '/certification';

export const allCertifications = async (page: number = 1, perPage: number = 10, search: string = '') => {
    const query = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString()
    });
    if (search) {
        query.append('search', search);
    }
    const res = await api.get(`${prefix}/list?${query.toString()}`);
    return res.data;
};

export const getCertification = (id: string | number) => api.get(`${prefix}/${id}`).then(res => res.data);

export const createCertification = (data: any) => api.post(prefix + '/store', data);

export const updateCertification = (certification: string | number, data: any) => api.patch(`${prefix}/${certification}`, data);

export const deleteCertification = (certification: any) => api.delete(`${prefix}/${certification}`);