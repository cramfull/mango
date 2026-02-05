import type { MediaResType, MediaStatusType } from "../../media/mediaType";
import type { CategoryType } from "../category/categoryType";
import type { AuctionType } from "./auctionType";

export interface SellerType {
  id: number;
  nickname: string;
  profileImageUrl: string;
}

export interface BidInfo {
  id: number;
  price: number;
  createdAt: string;
}

export interface AuctionDetailType {
  id: number;
  title: string;
  thumbnailUrl: string;
  startPrice: number;
  minPrice: number;
  viewCount: number;
  openAt: string;
  startAt: string;
  endAt: string;
  auctionStatus: AuctionType;
  category: CategoryType;
  isOwner: boolean;
  isLiked: boolean;
  isReminder: boolean;
  reminderCount: number;
  likeCount: number;
  mediaStatus: MediaStatusType;
  totalMediaCount: number;
  completedMediaCount: number;
  description: string;
  freshness: number;
  seller: SellerType;
  seller: SellerType;
  media: MediaResType[];
  bid?: BidInfo;
}
