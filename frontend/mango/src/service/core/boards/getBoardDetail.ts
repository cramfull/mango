import authClient from "../../authClient";

export const getBoardDetail = async (boardId: number | string) => {
  const res = await authClient.get(`/core/api/v1/boards/${boardId}`);
  return res.data;
};
