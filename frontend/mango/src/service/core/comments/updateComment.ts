import type Response from "../../../type/response";
import authClient from "../../authClient";

export type UpdateCommentReq = {
  content: string;
};

export const updateComment = async (
  commentId: number | string,
  payload: UpdateCommentReq,
) => {
  const res = await authClient.patch<Response<any>>(
    `/core/api/v1/comments/${commentId}`,
    payload,
  );
  return res.data;
};
