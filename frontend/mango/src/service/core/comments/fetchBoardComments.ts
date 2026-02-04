import type Response from "../../../type/response";
import authClient from "../../authClient";

export type BoardComment = {
  commentId: number;
  content: string;
  likeCount: number;
  replyCount: number;
  isLiked: boolean;
  writer: {
    userId: number;
    nickname: string;
    profileImage: string | null;
  };
  createdAt: string;
};

export type BoardCommentsRes = {
  cursor: {
    hasNext: boolean;
    nextCursorId: number | null;
    nextCursorValue: number | string | null;
  };
  sort: {
    by: string;
    direction: string;
  };
  contents: BoardComment[];
};

export const getBoardComments = async (
  boardId: number | string,
  sort: "latest" | "popular" = "latest",
  cursorId?: number | null,
  cursorValue?: number | string | null,
  size: number = 20,
) => {
  const by = sort === "popular" ? "LIKE" : "LATEST";
  
  const params: any = {
    by,
    size,
  };

  if (cursorId != null) params.cursorId = cursorId;
  if (cursorValue != null) params.cursorValue = cursorValue;

  const res = await authClient.get<Response<BoardCommentsRes>>(
    `/core/api/v1/boards/${boardId}/comments`,
    { params },
  );

  return res.data.data;
};
