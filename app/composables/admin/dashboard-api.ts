import api from "~/composables/admin/api";

export interface DashboardData {
    certificates_count?: number
    companies_count?: number
    categories_count?: number
    sub_categories_count?: number
    users_count?: number
    certifications_count?: number
}

export const allDashboards = () => api.get<{ data: DashboardData, success: boolean }>('/dashboard').then(res => res.data.data);