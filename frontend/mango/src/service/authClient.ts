import axios from "axios";
import useAuthStore from "../store/auth/useAuthStore";
import { safeAlert } from "../utils/errorUtils";

const authClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

// 요청 인터셉터
authClient.interceptors.request.use((config) => {
  const authorization = useAuthStore.getState().accessToken;
  if (authorization) {
    config.headers.Authorization = "Bearer " + authorization;
  }
  return config;
});

// 응답 인터셉터
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

authClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // 401 + 재시도 안 한 요청만
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = "Bearer " + token;
          return authClient(originalRequest);
        });
      }

      isRefreshing = true;

      try {
        const { login } = useAuthStore.getState();
        const newToken = await login();

        processQueue(null, newToken);
        originalRequest.headers.Authorization = "Bearer " + newToken;
        return authClient(originalRequest); // 원래 요청 재시도
      } catch (refreshError: any) {
        const { logout } = useAuthStore.getState();
        logout();

        // 로그아웃 요청 자체가 실패한 경우에는 알림을 띄우지 않음
        if (!refreshError.config?.url?.includes("/auth/logout")) {
          safeAlert("로그인이 필요한 서비스입니다.");
        }
        window.location.replace("/auth/signin");

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default authClient;
