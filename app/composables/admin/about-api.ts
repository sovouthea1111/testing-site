import api from "~/composables/admin/api";

const prefix = '/about';

export const allAbouts = async (page: number = 1, perPage: number = 10, search: string = '') => {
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

export const createAbout = (data: any) => api.post(prefix + '/store', data);

export const updateAbout = (about: string | number, data: any) => api.patch(`${prefix}/${about}`, data);

export const deleteAbout = (about: any) => api.delete(`${prefix}/${about}`);