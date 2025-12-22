import api from "~/composables/admin/api";

const prefix = '/menu-section';

export const allMenuSections = async (page: number = 1, perPage: number = 10, search: string) => {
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

export const createMenuSection = (data: any) => api.post(prefix + '/store', data);

export const updateMenuSection = (menuSection: string | number, data: any) => api.patch(`${prefix}/${menuSection}`, data);

export const deleteMenuSection = (menuSection: any) => api.delete(`${prefix}/${menuSection}`);

export const getCertificateCategoryMenuSections = async () => {
    const res = await api.get(`${prefix}/certificate-categories`);
    return res.data;
};

export const getServicesCategoryMenuSections = async () => {
    const res = await api.get(`${prefix}/services-categories`);
    return res.data;
};