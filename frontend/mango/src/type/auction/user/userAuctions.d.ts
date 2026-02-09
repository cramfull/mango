import type { MediaStatusType } from "../../media/mediaType";
import type { AuctionType } from "../auctions/auctionType";
import type { BidInfo } from "../auctions/auctionListType";

interface UserAuctionItemType {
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
  category: {
    id: number;
    name: string;
  };
  isOwner: boolean;
  isLiked: boolean;
  isReminder: boolean;
  reminderCount: number;
  likeCount: number;
  mediaStatus: MediaStatusType;
  totalMediaCount: number;
  completedMediaCount: number;
  bid?: BidInfo;
}

interface UserAuctionCursorType {
  hasNext: boolean;
  nextCursorId: number | null;
}

interface UserAuctionSortType {
  by: string;
  direction: "asc" | "desc";
}

export interface UserAuctionResType {
  cursor: UserAuctionCursorType;
  sort: UserAuctionSortType;
  contents: UserAuctionItemType[];
}
