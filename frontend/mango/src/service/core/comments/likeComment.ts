import type Response from "../../../type/response";
import authClient from "../../authClient";

export const likeComment = async (commentId: number | string) => {
  const res = await authClient.post<Response<any>>(
    `/core/api/v1/comments/${commentId}/likes`,
  );
  return res.data;
};

export const unlikeComment = async (commentId: number | string) => {
  const res = await authClient.delete<Response<any>>(
    `/core/api/v1/comments/${commentId}/likes`,
  );
  return res.data;
};
