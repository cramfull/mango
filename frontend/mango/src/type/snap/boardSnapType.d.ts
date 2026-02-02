import type { CategoryType } from "../auction/category/categoryType";
import type { MediaThumbnail } from "./snapType";
import type { BoardType } from "../board/boards/boardRegisterType";

export interface BoardContent {
  type: "BOARD";
  content: BoardData;
}

export interface BoardData {
  boardId: number;
  title: string;

  thumbnail: MediaThumbnail;
  boardType: BoardType;

  content: string;
  viewCount: number;
  category: CategoryType;

  writer: {
    userId: number;
    nickname: string;
    profileImage: string | null;
  };
  vote: {
    voteId: number;
    totalCount: number;
    agreeCount: number;
    disagreeCount: number;
    myChoice: boolean | null;
  };

  createdAt: string;
}
