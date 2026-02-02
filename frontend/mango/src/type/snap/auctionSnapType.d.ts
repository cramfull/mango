import type { AuctionType } from "../auction/auctions/auctionType";
import type { CategoryType } from "../auction/category/categoryType";
import type { MediaThumbnail } from "./snapType";

export interface AuctionContent {
  type: "AUCTION";
  content: AuctionData;
}

export interface AuctionData {
  id: number;
  userId: number;
  category: CategoryType;

  title: string;
  description: string;
  thumbnail: MediaThumbnail;

  startPrice: number;
  minPrice: number;
  freshness: number;
  viewCount: number;
  writer: {
    userId: number;
    nickname: string;
    profileImage: string | null;
  };

  openAt: string;
  startAt: string;
  endAt: string;

  status: AuctionType;
  isLiked: boolean;
  isReminder: boolean;
}
