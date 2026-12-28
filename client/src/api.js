import axios from "axios";

const api = axios.create({ baseURL: "/api" });
let accessToken = null;
let refreshing = null;

export const setToken = (token) => (accessToken = token);


export function refreshSession() {
  refreshing ??= axios
    .post("/api/auth/refresh")
    .then((res) => {
      setToken(res.data.accessToken);
      return res.data.user;
    })
    .finally(() => (refreshing = null));
  return refreshing;
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const request = error.config;
    const isAuthRoute = request.url.startsWith("/auth");
    if (error.response?.status === 401 && !request.retried && !isAuthRoute) {
      request.retried = true;
      try {
        await refreshSession();
      } catch {
        setToken(null);
        window.location.href = "/login";
        return Promise.reject(error);
      }
      return api(request);
    }
    return Promise.reject(error);
  }
);

export default api;