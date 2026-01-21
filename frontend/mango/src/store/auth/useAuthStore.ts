import { create } from "zustand";
import { persist } from "zustand/middleware";

type UserType = "User" | null;

interface AuthStore {
  userType: UserType;
  setUserType: (type: UserType) => void;
}

const useAuthStore = create(
  persist<AuthStore>(
    (set) => ({
      userType: null,
      setUserType: (type) => set((state) => ({ ...state, userType: type })),
    }),
    {
      name: "auth-store",
    },
  ),
);

export default useAuthStore;
