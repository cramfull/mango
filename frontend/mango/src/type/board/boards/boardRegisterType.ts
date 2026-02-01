import type { MediaResType, MediaStatusType } from "../../media/mediaType";

export type BoardType = "BUY" | "BYE";

export interface BoardRegisterReqType {
  title: string;
  content: string;
  categoryId: number;
  type: BoardType;
  mediaIds: number[];
}

export interface BoardRegisterResType {
  id: number;
  userId: number;
  categoryId: number;
  title: string;
  content: string;
  type: "BUY" | "BYE";

  viewCount: number;
  createdAt: string;
  updatedAt: string;

  media: MediaResType[];
  mediaStatus: MediaStatusType;
  totalMediaCount: number;
  completedMediaCount: number;

  isOwner: boolean;
  isLiked: boolean;
}
