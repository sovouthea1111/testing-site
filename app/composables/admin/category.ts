import api from "~/composables/admin/api";

const prefix = '/category';

export const allCategories = (page: number = 1, perPage: number = 10, search: string ) => {
    const query = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString()
    });
    if (search) {
        query.append('search', search);
    }

    return api.get(`${prefix}/list?${query.toString()}`).then(res => res.data);
};

export const createCategory = (data: any) => api.post(prefix + '/store', data);

export const updateCategory = (category: string | number, data: any) => api.patch(`${prefix}/${category}`, data);

export const deleteCategory = (category: any) => api.delete(`${prefix}/${category}`);