import axios from "axios";

const api = axios.create({
    baseURL: "https://testingacm.cbmedia-asia.com/api",
    headers: {
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use(
    (config) => {
        if (process.client) {
            const token = localStorage.getItem("access_token");
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const status = error?.response?.status;
        const originalRequest = error?.config || {};
        if (process.client && status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            const refreshToken = localStorage.getItem("refresh_token");
            if (refreshToken) {
                try {
                    const res = await axios.post("/api/refresh-token", { refresh_token: refreshToken }, {
                        headers: { "Content-Type": "application/json" }
                    });
                    const access = res?.data?.access_token;
                    const refresh = res?.data?.refresh_token;
                    if (access) {
                        localStorage.setItem("access_token", access);
                        if (refresh) {
                            localStorage.setItem("refresh_token", refresh);
                        }
                        originalRequest.headers = originalRequest.headers || {};
                        originalRequest.headers.Authorization = `Bearer ${access}`;
                        return api(originalRequest);
                    }
                } catch {
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("refresh_token");
                    if (typeof window !== "undefined") {
                        window.location.href = "/login";
                    }
                }
            }
        }
        return Promise.reject(error);
    }
);

export default api;
