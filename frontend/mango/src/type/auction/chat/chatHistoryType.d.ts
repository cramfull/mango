interface CursorType {
  hasNext: boolean;
  nextCursorId: number;
  nextCursorValue: null;
}

interface SortType {
  by: "up" | "down";
  direction: string;
}

interface ContentType {
  messageId: number;
  senderId: number;
  nickname: string;
  content: string;
  createdAt: string;
  isSeller: boolean;
}

export interface ChatHistoryType {
  cursor: CursorType;
  sort: SortType;
  contents: ContentType[];
}
