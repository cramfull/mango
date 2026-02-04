import type Response from "../../../type/response";
import authClient from "../../authClient";

export type CommentCountRes = {
  count: number;
};

export const getBoardCommentCount = async (boardId: number | string) => {
  const res = await authClient.get<Response<CommentCountRes>>(
    `/core/api/v1/boards/${boardId}/comments/count`,
  );
  return res.data.data;
};
