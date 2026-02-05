import { Link } from "react-router-dom";
import { readNotifications, deleteNotifications } from "../../service/notification/fetchNotifications";
import useNotificationStore from "../../store/notification/useNotificationStore";
import { useNotificationRedirect } from "../../hooks/useNotificationRedirect";
import { useEffect, useRef } from "react";

type Props = {
  onClose: () => void;
  ignoreRef?: React.RefObject<HTMLElement>;
};

export default function NotificationDropdown({ onClose, ignoreRef }: Props) {
  const { notifications, markAsRead, removeNotifications } = useNotificationStore();
  const { handleNotificationClick } = useNotificationRedirect();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(target) &&
        (!ignoreRef?.current || !ignoreRef.current.contains(target))
      ) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose, ignoreRef]);

  const displayNotifications = notifications;

  const handleReadAll = () => {
      const unreadIds = notifications.filter(n => !n.isRead).map(n => n.id);
      if (unreadIds.length > 0) {
         markAsRead(unreadIds);
         readNotifications(unreadIds).catch(console.error); 
      }
  };

  const handleDeleteAll = async () => {
    if (notifications.length === 0) return;
    const ids = notifications.map(n => n.id);
    try {
      await deleteNotifications(ids);
      removeNotifications(ids);
    } catch (error) {
      console.error("Failed to delete all notifications", error);
    }
  };

  const handleDeleteOne = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    try {
      await deleteNotifications([id]);
      removeNotifications([id]);
    } catch (error) {
      console.error("Failed to delete notification", error);
    }
  };

  const formatTime = (isoString?: string) => {
      if (!isoString) return "";
      const date = new Date(isoString);
      const now = new Date();
      const diff = (now.getTime() - date.getTime()) / 1000; // seconds
      
      if (diff < 60) return "방금 전";
      if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
      if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
      return `${Math.floor(diff / 86400)}일 전`;
  };
  
  const getIcon = (type: string) => {
      if (type.includes("DELIVERY")) return "/icons/noti/deliveryIcon.svg";
      if (type.includes("COMMENT")) return "/icons/noti/commentIcon.svg";
      // AUCTION_SOLD, AUCTION_EXPIRED, BID -> bidIcon.svg
      if (type === "AUCTION_SOLD" || type === "AUCTION_EXPIRED" || type.includes("BID")) return "/icons/noti/bidIcon.svg"; 
      // AUCTION_OPEN, AUCTION_START -> aucNotiIcon.svg
      return "/icons/noti/aucNotiIcon.svg";
  };

  return (
    <div ref={dropdownRef} className="absolute right-0 top-12 z-50 w-96 rounded-xl border border-grayscale-light bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-grayscale-light px-5 py-4 bg-gray-50/50 rounded-t-xl">
        <span className="font-bold text-lg text-grayscale-dark">알림</span>
        <div className="flex gap-3">
             <button 
                onClick={handleDeleteAll}
                className="text-xs text-grayscale-dark/50 hover:text-red-500 font-medium transition-colors"
            >
              전체 삭제
            </button>
             <div className="h-3 w-px bg-grayscale-dark/20 my-auto"></div>
            <button 
                onClick={handleReadAll}
                className="text-xs text-grayscale-dark/50 hover:text-grayscale-dark font-medium transition-colors"
            >
              모두 읽음
            </button>
        </div>
      </div>

      <div className="max-h-[28rem] overflow-y-auto scrollbar-hide">
        {displayNotifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-grayscale-dark/50">새로운 알림이 없습니다.</div>
        ) : (
            displayNotifications.map((noti) => (
          <div 
            key={noti.id} 
            className={`group relative flex gap-4 px-5 py-4 hover:bg-grayscale-light/5 cursor-pointer border-b border-grayscale-light/10 transition-colors ${noti.isRead ? 'opacity-60 bg-gray-50' : 'bg-white'}`}
            onClick={() => handleNotificationClick(noti, onClose)}
          >
            <div className="relative shrink-0">
                <img src={getIcon(noti.type)} alt="icon" className="h-10 w-10 p-1 bg-white rounded-full shadow-sm border border-gray-100" />
                {!noti.isRead && <div className="absolute top-0 right-0 h-2.5 w-2.5 rounded-full bg-primary-accent border-2 border-white" />}
            </div>
            
            <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex justify-between items-start">
                    <p className="text-sm text-grayscale-dark leading-relaxed line-clamp-2 text-left pr-6 font-medium">
                        {noti.message}
                    </p>
                     <button
                        onClick={(e) => handleDeleteOne(e, noti.id)}
                        className="opacity-0 group-hover:opacity-100 absolute right-4 top-4 text-grayscale-dark/30 hover:text-red-500 transition-all p-1"
                        aria-label="삭제"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </button>
                </div>
                <div className="mt-2 flex justify-end">
                    <span className="text-xs text-grayscale-dark/40 font-medium">
                        {formatTime(noti.createdAt)}
                    </span>
                </div>
            </div>
          </div>
            ))
        )}
      </div>

      <Link
        to="/notifications"
        onClick={onClose}
        className="block border-t border-grayscale-light bg-gray-50 px-4 py-3 text-center text-sm font-bold text-grayscale-dark/70 hover:bg-gray-100 transition-colors rounded-b-xl"
      >
        알림 전체보기
      </Link>
    </div>
  );
}
