import type { BoardRegisterResType } from "../../../type/board/boards/boardRegisterType";
import type Response from "../../../type/response";
import authClient from "../../authClient";

export type BoardType = "BUY" | "BYE";

// 게시글 등록
const postBoard = async (
  title: string,
  content: string,
  categoryId: number,
  type: BoardType,
  mediaIds: number[],
) => {
  const response = await authClient.post<Response<BoardRegisterResType>>(
    "/core/api/v1/boards",
    {
      title: title,
      content: content,
      categoryId: categoryId,
      type: type,
      mediaIds: mediaIds,
    },
  );

  return response.data.data;
};

export default postBoard;
