import { Link } from "react-router-dom";
import { readNotifications } from "../../service/notification/fetchNotifications";
import useNotificationStore from "../../store/notification/useNotificationStore";

type Props = {
  onClose: () => void;
};

export default function NotificationDropdown({ onClose }: Props) {
  const { notifications, markAsRead, addNotification } = useNotificationStore();

  const handleTestAdd = (e: React.MouseEvent) => {
      e.stopPropagation();
      addNotification({
          id: Date.now(),
          message: "테스트 알림입니다! " + new Date().toLocaleTimeString(),
          type: "AUCTION",
          isRead: false,
          createdAt: new Date().toISOString(),
          payload: {}
      });
  };
  
  const displayNotifications = notifications.slice(0, 5);

  const handleRead = async (id: number) => {
      try {
          await readNotifications([id]);
          markAsRead([id]);
      } catch (e) {
          console.error(e);
          markAsRead([id]);
      }
  };

  const handleReadAll = () => {
      const unreadIds = notifications.filter(n => !n.isRead).map(n => n.id);
      if (unreadIds.length > 0) {
         markAsRead(unreadIds);
         readNotifications(unreadIds).catch(console.error); 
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
      if (type === "DELIVERY") return "/icons/noti/deliveryIcon.svg";
      if (type === "AUCTION") return "/icons/noti/aucNotiIcon.svg"; 
      if (type === "COMMENT") return "/icons/noti/commentIcon.svg";
      if (type === "BID") return "/icons/noti/bidIcon.svg"; 
      return "/icons/noti/aucNotiIcon.svg";
  };

  return (
    <div className="absolute right-0 top-12 z-50 w-96 rounded-xl border border-grayscale-light bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-grayscale-light px-5 py-4 bg-gray-50/50 rounded-t-xl">
        <span className="font-bold text-lg text-grayscale-dark">알림</span>
        <div className="flex gap-3">
            <button 
                onClick={handleTestAdd}
                className="text-xs text-primary-accent hover:underline font-bold"
            >
                [테스트 발송]
            </button>
            <button 
                onClick={handleReadAll}
                className="text-xs text-grayscale-dark/50 hover:text-grayscale-dark font-medium"
            >
              모두 읽음
            </button>
        </div>
      </div>

      <div className="max-h-[28rem] overflow-y-auto">
        {displayNotifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-grayscale-dark/50">새로운 알림이 없습니다.</div>
        ) : (
            displayNotifications.map((noti) => (
          <div 
            key={noti.id} 
            className={`group relative flex gap-4 px-5 py-4 hover:bg-grayscale-light/5 cursor-pointer border-b border-grayscale-light/10 transition-colors ${noti.isRead ? 'opacity-60 bg-gray-50' : 'bg-white'}`}
            onClick={() => handleRead(noti.id)}
          >
            <div className="relative shrink-0">
                <img src={getIcon(noti.type)} alt="icon" className="h-10 w-10 p-1 bg-white rounded-full shadow-sm border border-gray-100" />
                {!noti.isRead && <div className="absolute top-0 right-0 h-2.5 w-2.5 rounded-full bg-primary-accent border-2 border-white" />}
            </div>
            
            <div className="flex min-w-0 flex-1 flex-col justify-between">
                <p className="text-sm text-grayscale-dark leading-relaxed line-clamp-2 text-left pr-2 font-medium">
                    {noti.message}
                </p>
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
