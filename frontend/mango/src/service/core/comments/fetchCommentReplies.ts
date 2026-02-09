import type Response from "../../../type/response";
import authClient from "../../authClient";
import type { BoardComment } from "./fetchBoardComments";

export type CommentRepliesRes = {
  cursor: {
    hasNext: boolean;
    nextCursorId: number | null;
    nextCursorValue: number | string | null;
  };
  contents: BoardComment[];
};

export const getCommentReplies = async (
  commentId: number | string,
  cursorId?: number | null,
  cursorValue?: number | string | null,
) => {
  const params: any = {
    size: 20,
  };

  if (cursorId) params.cursorId = cursorId;
  if (cursorValue) params.cursorValue = cursorValue;

  const res = await authClient.get<Response<CommentRepliesRes>>(
    `/core/api/v1/comments/${commentId}/replies`,
    { params },
  );

  return res.data.data;
};
