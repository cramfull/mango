import type Response from "../../../type/response";
import authClient from "../../authClient";

export type BoardVoteResType = {
  totalCount: number;
  agreeCount: number;
  disagreeCount: number;
};

// 투표하기
export const createBoardVote = async (
  boardId: number | string,
  choice: boolean,
) => {
  const res = await authClient.post<Response<BoardVoteResType>>(
    `/core/api/v1/boards/${boardId}/votes`,
    { choice },
  );
  return res.data.data;
};

// 투표 변경
export const updateBoardVote = async (
  boardId: number | string,
  choice: boolean,
) => {
  const res = await authClient.patch<Response<BoardVoteResType>>(
    `/core/api/v1/boards/${boardId}/votes`,
    { choice },
  );
  return res.data.data;
};

// 투표 취소
export const deleteBoardVote = async (boardId: number | string) => {
  const res = await authClient.delete<Response<BoardVoteResType>>(
    `/core/api/v1/boards/${boardId}/votes`,
  );
  return res.data.data;
};

// counts 변환은 그대로 사용
// counts 변환 (data가 없을 경우 기본값 0 처리로 크래시 방지)
export const toVoteCounts = (data: BoardVoteResType | null | undefined) => ({
  pros: data?.agreeCount ?? 0,
  cons: data?.disagreeCount ?? 0,
});
