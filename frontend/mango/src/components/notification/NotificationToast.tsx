import { useEffect, useState } from "react";
import useNotificationStore from "../../store/notification/useNotificationStore";
import { useLocation } from "react-router-dom";
import { useNotificationRedirect } from "../../hooks/useNotificationRedirect";

export default function NotificationToast() {
  const { lastNotification, clearLastNotification } = useNotificationStore();
  const { handleNotificationClick } = useNotificationRedirect();
  const [visible, setVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Clear toast when location changes
    clearLastNotification();
    setVisible(false);
  }, [location.pathname, clearLastNotification]);

  useEffect(() => {
    if (lastNotification) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(clearLastNotification, 300); 
      }, 5000); // Increased duration slightly for readability
      return () => clearTimeout(timer);
    }
  }, [lastNotification, clearLastNotification]);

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

  if (!lastNotification && !visible) return null;
  // If exit animation needed, we rely on local state or lastNotification persistence logic.
  // For now simple check.
  if (!lastNotification) return null;

  return (
    <div
      className={`fixed bottom-10 right-10 z-[100] w-96 bg-white shadow-2xl rounded-2xl border border-grayscale-light p-5 flex gap-4 cursor-pointer transition-all duration-500 transform ${
        visible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      }`}
      onClick={() => {
        handleNotificationClick(lastNotification, () => {
             setVisible(false);
             clearLastNotification();
        });
      }}
    >
      <div className="flex-shrink-0 pt-1">
        <img
          src={
            lastNotification.type.includes("SEARCH") ? "/icons/header/searchIcon.svg" :
            lastNotification.type.includes("DELIVERY") ? "/icons/noti/deliveryIcon.svg" :
            lastNotification.type.includes("COMMENT") ? "/icons/noti/commentIcon.svg" :
            lastNotification.type.includes("BID") || lastNotification.type.includes("SOLD") || lastNotification.type.includes("EXPIRED") ? "/icons/noti/bidIcon.svg" :
            "/icons/noti/aucNotiIcon.svg"
          }
          alt="Notification"
          className="h-12 w-12 rounded-full bg-orange-50 p-2 shadow-sm"
        />
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <p className="text-base font-bold text-grayscale-dark text-left mb-1">
            새로운 알림
        </p>
        <p className="text-sm text-grayscale-dark/90 line-clamp-2 text-left leading-relaxed break-keep">
          {lastNotification.message}
        </p>
        <div className="mt-2 flex justify-end">
             <span className="text-xs text-grayscale-dark/50 font-medium">
                {formatTime(lastNotification.createdAt)}
             </span>
        </div>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setVisible(false);
          setTimeout(clearLastNotification, 300);
        }}
        className="absolute top-4 right-4 text-grayscale-dark/30 hover:text-grayscale-dark transition"
      >
        ✕
      </button>
    </div>
  );
}
