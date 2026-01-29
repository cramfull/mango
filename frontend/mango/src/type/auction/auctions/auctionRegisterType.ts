import type { AuctionStatus } from "../../../components/auction/AuctionItemCard";
import type { MediaResType, MediaStatusType } from "../../media/mediaType";

export interface AuctionRegisterReqType {
  categoryId: number;
  title: string;
  description: string;
  startPrice: number;
  minPrice: number;
  startAt: string;
  freshness: number;
  mediaIds: number[];
}

export interface AuctionRegisterResType {
  id: number;
  userId: number;
  categoryId: number;
  title: string;
  description: string;
  startPrice: number;
  minPrice: number;
  freshness: number;
  viewCount: number;
  openAt: string;
  startAt: string;
  endAt: string;
  auctionStatus: AuctionStatus;
  media: MediaResType[];
  mediaStatus: MediaStatusType;
  totalMediaCount: number;
  completedMediaCount: number;
  isOwner: boolean;
  isLiked: boolean;
}
