import api from "~/composables/admin/api";

const prefix = '/company';

export const allCompanies = (page: number = 1, perPage: number = 10, search: string = '') => {
    const query = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString()
    });
    if (search) {
        query.append('search', search);
    }
    return api.get(`${prefix}/list?${query.toString()}`).then(res => res.data);
};

export const createCompany = (data: any) => api.post(prefix + '/store', data);

export const updateCompany = (company: string | number, data: any) => api.patch(`${prefix}/${company}`, data);

export const deleteCompany = (company: string | number) => api.delete(`${prefix}/${company}`);
