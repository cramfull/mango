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
) => {
  const params: any = {
    sort: sort === "popular" ? "likeCount,DESC" : "createdAt,DESC",
    size: 20,
  };

  if (cursorId) params.cursorId = cursorId;
  if (cursorValue) params.cursorValue = cursorValue;

  const res = await authClient.get<Response<BoardCommentsRes>>(
    `/core/api/v1/boards/${boardId}/comments`,
    { params },
  );

  return res.data.data;
};
