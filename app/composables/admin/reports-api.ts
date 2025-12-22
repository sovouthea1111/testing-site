import api from "~/composables/admin/api";

const prefix = '/reports';

export const getSuspendedCertificates = (params: any) => {
    return api.get(`${prefix}/certificate-suspended`, { params }).then(res => res.data);
};

export const exportSuspendedCertificatesExcel = (params: any) => {
    return api.post(`${prefix}/certificate-suspended/export-excel`, params, { responseType: 'blob' });
};
