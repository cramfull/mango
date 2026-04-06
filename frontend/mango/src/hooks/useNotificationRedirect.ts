import { useNavigate } from "react-router-dom";
import type { NotificationItem } from "../type/notification/notificationType";
import { readNotifications } from "../service/notification/fetchNotifications";
import useNotificationStore from "../store/notification/useNotificationStore";

export const useNotificationRedirect = () => {
    const navigate = useNavigate();
    const { markAsRead } = useNotificationStore();

    const handleNotificationClick = async (noti: NotificationItem, onClose?: () => void) => {
        // 1. Mark as read (Optimistic update + API call)
        if (!noti.isRead) {
            markAsRead([noti.id]);
            readNotifications([noti.id]).catch(err => console.error("Failed to mark read:", err));
        }

        // 2. Navigation Logic
        const { type, payload } = noti;
        
        // AUCTION variants
        if (type === "AUCTION_OPEN" || type === "AUCTION_START") {
            if (payload.auctionId) navigate(`/auction/detail/${payload.auctionId}`);
        }
        else if (type === "AUCTION_SOLD") {
             // User requested specific logic: SOLD -> bid detail
             if (payload.bidId) navigate(`/bid/detail/${payload.bidId}`);
        }
        else if (type === "AUCTION_EXPIRED") {
             if (payload.auctionId) navigate(`/auction/detail/${payload.auctionId}`);
        }
        
        // DELIVERY
        else if (type === "DELIVERY_NEW" || type === "DELIVERY_UPDATE") {
            if (payload.bidId) navigate(`/bid/detail/${payload.bidId}`);
        }
        
        // BOARD / COMMENT
        else if (type.includes("COMMENT") || type.includes("COMENT")) {
             if (payload.boardId) {
                 navigate(`/board/detail/${payload.boardId}`);
             }
        }
        
        // 3. Close Dropdown if callback provided
        if (onClose) onClose();
    };

    return { handleNotificationClick };
};
