import client from "../../client";

export type BoardType = "buy" | "bye";
export type BoardSort = "latest" | "popular";

type ApiBoardType = "BUY" | "BYE";
type ApiSortBy = "LATEST" | "OLDEST" | "POPULAR";

const toApiType = (t: BoardType): ApiBoardType => (t === "buy" ? "BUY" : "BYE");

// cursor 관련 파라미터 추가
export const getBoardList = async (
  boardType: BoardType,
  sort: BoardSort,
  cursorId?: number,
  cursorValue?: number | string
) => {
  const by: ApiSortBy = sort === "popular" ? "POPULAR" : "LATEST";

  const params: any = {
    type: toApiType(boardType),
    by,
    size: 20, // 기본값 설정
  };

  if (cursorId !== undefined) {
    params.cursorId = cursorId;
  }
  if (cursorValue !== undefined) {
    params.cursorValue = cursorValue;
  }

  const res = await client.get("/core/api/v1/boards", {
    params,
  });

  return res.data;
};
