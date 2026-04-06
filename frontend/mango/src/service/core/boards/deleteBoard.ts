// src/service/core/boards/deleteBoard.ts
import authClient from "../../authClient";
import type Response from "../../../type/response";

const deleteBoard = async (boardId: number | string) => {
  const res = await authClient.delete<Response<{}>>(
    `/core/api/v1/boards/${boardId}`,
  );
  return res.data;
};

export default deleteBoard;
