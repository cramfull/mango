import type { MediaStatusType } from "../../media/mediaType";
import type { CategoryType } from "../category/categoryType";
import type { AuctionType } from "./auctionType";

interface CursorType {
  hasNext: boolean;
  nextCursorId: number | null;
}

interface SortType {
  by: string;
  direction: string;
}

export interface BidInfo {
  id: number;
  price: number;
  createdAt: string;
  escrowStatus?: string | null;
}

export interface ContentType {
  id: number;
  title: string;
  thumbnailUrl: string;
  startPrice: number;
  minPrice: number;
  viewCount: number;
  openAt: string;
  startAt: string;
  endAt: string;
  createdAt?: string;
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
  bid?: BidInfo;
}

export interface AuctionListType {
  cursor: CursorType;
  sort: SortType;
  contents: ContentType[];
}

interface ReminderContentType {
  auctionReminderId: number;
  reminderType: string;
  notifyAt: string;
  reminderStatus: string;
  auction: ContentType;
}

export interface AuctionReminderListType {
  cursor: CursorType;
  sort: SortType;
  contents: ReminderContentType[];
}

interface LikeContentType {
  auctionLikeId: number;
  createdAt: string;
  modifiedAt: string;
  auctionSimpleResponseDto: ContentType;
}
export interface AuctionLikeListType {
  cursor: CursorType;
  sort: SortType;
  contents: LikeContentType[];
}
