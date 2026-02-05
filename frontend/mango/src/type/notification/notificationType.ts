export type NotificationType = "AUCTION" | "CHAT" | "DELIVERY_NEW" | "DELIVERY_UPDATE" | "COMMENT";

// API Response type for individual notification
// Based on:
// {
//     "id": 10,
//     "type": "AUCTION",
//     "payload": {
//         "auctionId": 123,
//         "auctionTitle": "맥북 프로 팝니다",
//         "auctionStatus": "ONGOING"
//     },
//     "message": "등록하신 경매에 새로운 입찰이 있습니다.",
//     "isRead": false,
//     "createdAt": "2024-02-01T14:30:00"
// }

export interface NotificationPayload {
  // Common
  receiverId?: number;
  
  // AUCTION related
  auctionId?: number;
  auctionTitle?: string;
  auctionStatus?: string;
  bidId?: number; // for SOLD, EXPIRED, DELIVERY_NEW, DELIVERY_UPDATE
  
  // CHAT related
  senderId?: number;
  senderNickName?: string;
  
  // COMMENT related
  boardId?: number;
  boardTitle?: string;
  commentId?: number;
  userName?: string;
}

export interface NotificationItem {
  id: number;
  type: NotificationType | string; // Type might be more specific like "AUCTION_OPEN" etc in SSE, but list might return broad type? User example shows "AUCTION", "CHAT".
  payload: NotificationPayload;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationListRes {
  count: number;
  contents: NotificationItem[];
}

export interface NotificationCountRes {
  notificationCount: number;
}
