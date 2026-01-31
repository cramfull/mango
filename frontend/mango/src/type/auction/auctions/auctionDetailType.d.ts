import type { MediaResType, MediaStatusType } from "../../media/mediaType";
import type { AuctionType } from "./auctionType";

export interface AuctionDetailType {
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
  auctionStatus: AuctionType;
  media: MediaResType[];
  mediaStatus: MediaStatusType;
  totalMediaCount: number;
  completedMediaCount: number;
  isOwner: boolean;
  isLiked: boolean;
}
