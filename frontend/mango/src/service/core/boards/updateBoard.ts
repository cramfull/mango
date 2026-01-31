import type Response from "../../../type/response";
import authClient from "../../authClient";
import type { BoardRegisterResType } from "../../../type/board/boards/boardRegisterType";
import type { BoardType } from "./fetchBoardRegister"; // 너가 BoardType을 어디에 두는지에 맞춰 import 수정

export type UpdateBoardReq = {
  title: string;
  content: string;
  categoryId: number;
  type: BoardType;
  mediaIds?: number[];
};

const updateBoard = async (
  boardId: number | string,
  payload: UpdateBoardReq,
) => {
  const res = await authClient.patch<Response<BoardRegisterResType>>(
    `/core/api/v1/boards/${boardId}`,
    payload,
  );
  return res.data.data;
};

export default updateBoard;
