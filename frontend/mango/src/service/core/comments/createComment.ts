import type Response from "../../../type/response";
import authClient from "../../authClient";

export type CreateCommentReq = {
  boardId: number | string;
  parentId: number | string | null;
  content: string;
};

export const createComment = async (payload: CreateCommentReq) => {
  const res = await authClient.post<Response<any>>(
    `/core/api/v1/comments`,
    payload,
  );
  return res.data;
};
