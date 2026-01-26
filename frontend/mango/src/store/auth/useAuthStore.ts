import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { TokenType } from "../../type/auth/tokenType";

import fetchLogout from "../../service/core/auth/logout";
import refreshToken from "../../service/core/auth/refreshToken";

type UserType = "User" | null;

interface AuthStore {
  userType: UserType;
  authData: TokenType | null; // 로그인 시 받는 데이터
  login: () => Promise<void>;
  setUserType: (type: UserType) => void;
  logout: () => void;
}

const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      userType: null,
      authData: null,
      setUserType: (type) => set({ userType: type }),
      login: async () => {
        try {
          const response = await refreshToken();

          const data = {
            accessToken: response.accessToken,
            userId: response.userId,
            nickname: response.nickname,
          };

          set({ authData: data, userType: "User" });
        } catch (err) {
          set({ userType: null, authData: null });
          throw err;
        }
      },
      logout: async () => {
        await fetchLogout();
        set({
          userType: null,
          authData: null,
        });
      },
    }),
    {
      name: "auth-store",
      partialize: (state) => ({
        userType: state.userType,
        nickname: state.authData?.nickname,
      }),
    },
  ),
);

export default useAuthStore;
