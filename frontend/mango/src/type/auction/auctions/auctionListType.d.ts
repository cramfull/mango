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

interface ContentType {
  id: number;
  title: string;
  startPrice: number;
  minPrice: number;
  viewCount: number;
  openAt: string;
  endAt: string;
  auctionStatus: AuctionType;
  category: CategoryType;
  isOwner: boolean;
  isLiked: boolean;
  mediaStatus: MediaStatusType;
  totalMediaCount: number;
  completedMediaCount: number;
}

export interface AuctionListType {
  cursor: CursorType;
  sort: SortType;
  contents: ContentType[];
}
