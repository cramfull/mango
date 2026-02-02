import type { AuctionContent } from "./auctionSnapType";
import type { BoardContent } from "./boardSnapType";

export type ContentType = "BOARD" | "AUCTION";

interface CursorInfo {
  hasNext: boolean;
  nextCursorId: number | null;
}

interface SortInfo {
  by: string;
  direction: string;
}

export interface MediaThumbnail {
  mediaId: number;
  mediaUrl: string;
  thumbnailUrl: string | null;
  type: "VIDEO" | "IMAGE";
}

export type ContentItem = BoardContent | AuctionContent;

export interface MixedContentResponse {
  cursor: CursorInfo;
  sort: SortInfo;
  contents: ContentItem[];
}
