import { create } from "zustand";
import { persist } from "zustand/middleware";

import fetchLogout from "../../service/core/auth/logout";
import refreshToken from "../../service/core/auth/refreshToken";

type UserType = "User" | null;

interface AuthStore {
  userType: UserType;
  accessToken: string | null; // 로그인 시 받는 데이터
  login: () => Promise<string>;
  setUserType: (type: UserType) => void;
  logout: () => void;
}

const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      userType: null,
      accessToken: null,
      setUserType: (type) => set({ userType: type }),
      login: async () => {
        try {
          const response = await refreshToken();

          set({
            accessToken: response.accessToken,
            userType: "User",
          });
          return response.accessToken;
        } catch (err) {
          set({ userType: null, accessToken: null });
          throw err;
        }
      },
      logout: async () => {
        await fetchLogout();
        set({
          userType: null,
          accessToken: null,
        });
      },
    }),
    {
      name: "auth-store",
      partialize: (state) => ({
        userType: state.userType,
        accessToken: state.accessToken,
      }),
    },
  ),
);

export default useAuthStore;
