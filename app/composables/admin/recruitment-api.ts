import api from "~/composables/admin/api";

const prefix = '/recruitment';

export const allRecruitments = async (page: number = 1, perPage: number = 10, search: string = '') => {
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

export const getRecruitment = (id: string | number) => api.get(`${prefix}/${id}`).then(res => res.data);

export const createRecruitment = (data: any) => api.post(prefix + '/store', data);

export const updateRecruitment = (recruitment: string | number, data: any) => api.patch(`${prefix}/${recruitment}`, data);

export const deleteRecruitment = (recruitment: string | number) => api.delete(`${prefix}/${recruitment}`);
