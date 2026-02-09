import axios from "axios";
import useAuthStore from "../store/auth/useAuthStore";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;

    // 401/403 발생 시 (비회원이 권한 없는 요청을 시도하거나 토큰 만료 시)
    if (status === 401 || status === 403) {
      const { logout } = useAuthStore.getState();
      logout();

      // 로그인 페이지가 아닌 경우에만 이동
      if (
        !window.location.pathname.includes("/auth/signin") &&
        !window.location.pathname.startsWith("/auth")
      ) {
        // 로그아웃 요청이 아니거나 특정 조건에서만 알림을 띄우고 싶은 경우 여기서 처리 가능
        // 현재는 ProtectedRoute에서 진입 시점에만 알림을 띄우기로 함
        // 로그아웃 요청(/auth/logout)은 알림 없이 조용히 처리되어야 함
        window.location.replace("/auth/signin");
      }
    }

    return Promise.reject(error);
  },
);

export default client;
