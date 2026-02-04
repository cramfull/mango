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
      const { logout } = useAuthStore.getState();
      logout();

      // 로그인 페이지가 아닌 경우에만 이동 (무한 리다이렉트 방지)
      // 또한, 회원가입 관련 페이지(/auth/...)에서는 전역 리다이렉트 억제 (만료 체크 등 개별 로직 수행을 위해)
      if (
        !window.location.pathname.includes("/auth/signin") &&
        !window.location.pathname.startsWith("/auth")
      ) {
        alert("로그인이 필요합니다.");
        window.location.href = "/auth/signin";
      }
    }

    return Promise.reject(error);
  },
);
