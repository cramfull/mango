import { create } from "zustand";

interface BottomSheetState {
  isOpened: boolean;
  openBottomSheet: () => void;
  closeBottomSheet: () => void;
}

const useBottomSheetStore = create<BottomSheetState>((set) => ({
  isOpened: false,
  openBottomSheet: () => set({ isOpened: true }),
  closeBottomSheet: () => set({ isOpened: false }),
}));

export default useBottomSheetStore;
