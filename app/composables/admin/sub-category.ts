import api from "~/composables/admin/api";

const prefix = '/sub-category';

export const allSubCategories = (page: number = 1, perPage: number = 10, search: string ) => {
    const query = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString()
    });
    if (search) {
        query.append('search', search);
    }

    return api.get(`${prefix}/list?${query.toString()}`).then(res => res.data);
};

export const createSubCategory = (data: any) => api.post(prefix + '/store', data);

export const updateSubCategory = (subCategory: string | number, data: any) => api.patch(`${prefix}/${subCategory}`, data);

export const deleteSubCategory = (subCategory: any) => api.delete(`${prefix}/${subCategory}`);