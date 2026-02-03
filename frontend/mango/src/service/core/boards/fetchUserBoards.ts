import type Response from "../../../type/response";
import authClient from "../../authClient";

export type UserBoardItem = {
  boardId: number;
  title: string;
  thumbnailUrl: string | null;
  viewCount: number;
  commentCount: number;
  category: {
    id: number;
    name: string;
  };
  writer: {
    userId: number;
    nickname: string;
    profileImage: string | null;
  };
  createdAt: string;
};

export type UserBoardsRes = {
  cursor: {
    hasNext: boolean;
    nextCursorId: number | null;
    nextCursorValue: any | null;
  };
  sort: {
    by: string;
    direction: string;
  };
  contents: UserBoardItem[];
};

export const getUserBoards = async (
  cursorId?: number | null,
  size: number = 20,
  type?: string, // "BUY" | "BYE"
) => {
  const params: any = {
    size,
    sort: "createdAt,DESC", // 기본값 설정
  };

  if (cursorId) {
    params.cursorId = cursorId;
  }
  
  if (type) {
    params.type = type;
  }

  const res = await authClient.get<Response<UserBoardsRes>>(
    "/core/api/v1/boards/users",
    { params },
  );
  return res.data.data;
};
