import axios from "axios";
import useAuthStore from "../store/auth/useAuthStore";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

export default client;

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;

    if (status === 401 || status === 403) {
      const { logout } = useAuthStore();
      logout();

      // 로그인 페이지로 이동
      window.location.href = "/auth/signin";
    }

    return Promise.reject(error);
  },
);
