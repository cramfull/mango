import type Response from "../../../type/response";
import authClient from "../../authClient";

export const deleteComment = async (commentId: number | string) => {
  const res = await authClient.delete<Response<any>>(
    `/core/api/v1/comments/${commentId}`,
  );
  return res.data;
};
