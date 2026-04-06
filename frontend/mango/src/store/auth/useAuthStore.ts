import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserType } from "../../type/user/userType";

import fetchLogout from "../../service/core/auth/logout";
import refreshToken from "../../service/core/auth/refreshToken";
import { jwtDecode } from "jwt-decode";
import { getUsers } from "../../service/core/users/fetchUsers";

type AuthUserType = "User" | null;

interface AuthStore {
  userType: AuthUserType;
  accessToken: string | null; // 로그인 시 받는 데이터
  userInfo: UserType | null;
  login: () => Promise<string>;
  setUserType: (type: AuthUserType) => void;
  setUserInfo: (user: UserType | null) => void;
  logout: () => void;
}

const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      userType: null,
      accessToken: null,
      userInfo: null,
      setUserType: (type) => set({ userType: type }),
      setUserInfo: (user) => set({ userInfo: user }),
      login: async () => {
        try {
          const response = await refreshToken();

          const decoded = jwtDecode<{ userId: number }>(response.accessToken);
          const userInfo = await getUsers(String(decoded.userId), true);

          set({
            accessToken: response.accessToken,
            userType: "User",
            userInfo,
          });
          return response.accessToken;
        } catch (err) {
          set({ userType: null, accessToken: null, userInfo: null });
          throw err;
        }
      },
      logout: async () => {
        try {
          await fetchLogout();
        } catch (error) {
          console.error("Logout API failed:", error);
        }
        set({
          userType: null,
          accessToken: null,
          userInfo: null,
        });
      },
    }),
    {
      name: "auth-store",
      partialize: (state) => ({
        userType: state.userType,
        accessToken: state.accessToken,
        userInfo: state.userInfo,
      }),

      onRehydrateStorage: () => (state, error) => {
        if (error || !state) return;

        (async () => {
          if (state.userType !== "User") return;

          try {
            const response = await refreshToken();
            const decoded = jwtDecode<{ userId: number }>(response.accessToken);
            const userInfo = await getUsers(String(decoded.userId), true);

            useAuthStore.setState({
              accessToken: response.accessToken,
              userType: "User",
              userInfo,
            });
          } catch (err) {
            useAuthStore.setState({
              userType: null,
              accessToken: null,
              userInfo: null,
            });
          }
        })();
      },
    },
  ),
);

export default useAuthStore;
