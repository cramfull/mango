import { create } from "zustand";

type BoardType = "BUY" | "BYE";

interface BoardState {
  activeType: BoardType | null;
  setActiveType: (type: BoardType | null) => void;
}

const useBoardStore = create<BoardState>((set) => ({
  activeType: null,
  setActiveType: (type) => set({ activeType: type }),
}));

export default useBoardStore;
