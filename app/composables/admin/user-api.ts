import api from "~/composables/admin/api";

const prefix = '/user';

export const allUsers = (page: number = 1, perPage: number = 10, search: string = '') => {
    const query = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString()
    });
    if (search) {
        query.append('search', search);
    }
    return api.get(`${prefix}/user-list?${query.toString()}`).then(res => res.data);
};

export const getUser = async (id: string | number) => {
    try {
        const response = await api.post(`${prefix}/show`, { id });
        return response.data;
    } catch (error: any) {
        const allUsersResponse = await allUsers();
        const users = allUsersResponse.users || allUsersResponse;
        const user = Array.isArray(users) ? users.find((u: any) => u.id == id) : null;
        if (user) {
            return { user };
        }
        throw error;
    }
};

export const createUser = (data: any) => api.post(prefix + '/register', data);

export const updateUser = (id: string | number, data: any) => api.patch(`${prefix}/${id}`, data);

export const deleteUser = (user: any) => api.delete(`${prefix}/${user}`);