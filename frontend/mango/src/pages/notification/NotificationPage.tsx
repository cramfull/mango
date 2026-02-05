import { useState, useEffect } from "react";
import { readNotifications, deleteNotifications } from "../../service/notification/fetchNotifications.ts";
import useNotificationStore from "../../store/notification/useNotificationStore";
import Header from "../../components/header/Header";
import { useNotificationRedirect } from "../../hooks/useNotificationRedirect";

export default function NotificationPage() {
  const { notifications, markAsRead, removeNotifications, fetchInitialData } = useNotificationStore();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const { handleNotificationClick } = useNotificationRedirect();

  useEffect(() => {
    fetchInitialData();
  }, []);

  const formatTime = (isoString?: string) => {
      if (!isoString) return "";
      const date = new Date(isoString);
      const now = new Date();
      const diff = (now.getTime() - date.getTime()) / 1000;
      
      if (diff < 60) return "방금 전";
      if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
      if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
      return `${Math.floor(diff / 86400)}일 전`;
  };

  const getIcon = (type: string) => {
      // 1. DELIVERY
      if (type.includes("DELIVERY")) return "/icons/noti/deliveryIcon.svg";
      // 2. COMMENT
      if (type.includes("COMMENT") || type.includes("COMENT")) return "/icons/noti/commentIcon.svg"; // Handle typo just in case
      // 3. BID / SOLD / EXPIRED -> bidIcon (Hammer)
      if (type.includes("BID") || type === "AUCTION_SOLD" || type === "AUCTION_EXPIRED") return "/icons/noti/bidIcon.svg";
      // 4. Default AUCTION (OPEN, START) -> aucNotiIcon (Bell)
      return "/icons/noti/aucNotiIcon.svg";
  };

  const handleSelect = (id: number) => {
      if (selectedIds.includes(id)) {
          setSelectedIds(prev => prev.filter(sid => sid !== id));
      } else {
          setSelectedIds(prev => [...prev, id]);
      }
  };

  const handleDelete = async (ids: number[]) => {
      if(ids.length === 0) return;
      if(!confirm(`${ids.length}개의 알림을 삭제하시겠습니까?`)) return;
      
      try {
          // Update Store locally
          removeNotifications(ids);
          setSelectedIds(prev => prev.filter(id => !ids.includes(id)));
          
          await deleteNotifications(ids);
      } catch(e) {
          console.error(e);
      }
  };
  
  const handleReadAll = async () => {
      const unreadIds = notifications.filter(n => !n.isRead).map(n => n.id);
      if(unreadIds.length === 0) return;
      try {
          await readNotifications(unreadIds);
          markAsRead(unreadIds);
      } catch(e) {
          console.error(e);
          markAsRead(unreadIds);
      }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="flex items-center justify-between border-b border-grayscale-light pb-4 mb-6">
          <h1 className="text-xl font-bold text-grayscale-dark">알림</h1>
          <div className="flex gap-3 text-sm text-grayscale-dark/60">
              {selectedIds.length > 0 && (
                 <button onClick={() => handleDelete(selectedIds)} className="font-semibold text-red-500 hover:text-red-600 transition-colors">
                     선택 삭제 ({selectedIds.length})
                 </button>
              )}
              <button onClick={handleReadAll} className="hover:text-black transition-colors">모두 읽음</button>
              <button 
                  onClick={() => handleDelete(notifications.map(n => n.id))} 
                  className="hover:text-black transition-colors"
                  disabled={notifications.length === 0}
              >
                  전체 삭제
              </button>
          </div>
        </div>

        <div className="space-y-4">
          {notifications.length === 0 && (
              <div className="text-center py-20 text-grayscale-dark/50 bg-gray-50 rounded-lg">알림이 없습니다.</div>
          )}

          {notifications.map((noti) => (
            <div key={noti.id} className={`flex items-center gap-4 p-5 rounded-xl border transition-all ${selectedIds.includes(noti.id) ? 'bg-primary-accent/5 border-primary-accent/20' : 'hover:bg-grayscale-light/5 border-transparent hover:border-grayscale-light/20'}`}>
               <div className="shrink-0">
                 <input 
                    type="checkbox" 
                    checked={selectedIds.includes(noti.id)} 
                    onChange={() => handleSelect(noti.id)}
                    className="h-5 w-5 rounded border-gray-300 text-primary-accent focus:ring-primary-accent cursor-pointer"
                 />
               </div>

               <img src={getIcon(noti.type)} alt="" className="h-12 w-12 shrink-0 p-1 bg-gray-50 rounded-full shadow-sm" />
               
               <div className="flex-1 min-w-0 cursor-pointer mr-4" onClick={() => handleNotificationClick(noti)}>
                   <div className="flex items-center gap-2">
                       {!noti.isRead && <div className="h-2 w-2 shrink-0 rounded-full bg-primary-accent"></div>}
                       <p className={`text-base font-medium leading-relaxed break-keep text-left ${noti.isRead ? 'text-grayscale-dark/70' : 'text-grayscale-dark'}`}>
                           {noti.message}
                       </p>
                   </div>
               </div>
               
               <span className="text-sm text-grayscale-dark/50 whitespace-nowrap shrink-0 font-medium">
                   {formatTime(noti.createdAt)}
               </span>
               
               <button 
                  onClick={() => handleDelete([noti.id])} 
                  className="text-grayscale-dark/30 hover:text-grayscale-dark p-2 shrink-0 transition-colors"
                  aria-label="delete"
               >
                   ✕
               </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
