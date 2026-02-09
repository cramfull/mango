import type Response from "../../../type/response";
import authClient from "../../authClient";

export type BoardHistoryItem = {
  boardId: number;
  category: {
    id: number;
    name: string;
  };
  writer: {
    userId: number;
    nickname: string;
    profileImage: string | null;
  };
  title: string;
  thumbnailUrl: string | null;
  viewCount: number;
  createdAt: string;
  mediaStatus: string;
  totalMediaCount: number;
  completedMediaCount: number;
};

export type BoardHistoryRes = {
  count: number;
  contents: BoardHistoryItem[];
};

export const getBoardHistory = async () => {
  const res = await authClient.get<Response<BoardHistoryRes>>(
    "/core/api/v1/boards/history",
  );
  return res.data.data;
};
