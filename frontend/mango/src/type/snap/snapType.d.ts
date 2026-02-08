import type { AuctionContent } from "./auctionSnapType";
import type { BoardContent } from "./boardSnapType";

export type ContentType = "BOARD" | "AUCTION";

export interface MediaThumbnail {
  mediaId: number;
  mediaUrl: string;
  thumbnailUrl: string | null;
  type: "VIDEO" | "IMAGE";
}

export type ContentItem = BoardContent | AuctionContent;

export interface MixedContentResponse {
  count: number;
  contents: ContentItem[];
}
