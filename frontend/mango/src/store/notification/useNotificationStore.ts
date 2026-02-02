import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getSSESubscribeUrl, getNotifications, getUnreadCount } from "../../service/notification/fetchNotifications";
import type { NotificationItem } from "../../type/notification/notificationType";

interface NotificationStore {
  // State
  isPushEnabled: boolean;
  notifications: NotificationItem[];
  unreadCount: number;
  lastNotification: NotificationItem | null; // For toast
  eventSource: EventSource | null;

  // Actions
  setPushEnabled: (enabled: boolean) => void;
  setNotifications: (notifications: NotificationItem[]) => void;
  setUnreadCount: (count: number) => void;
  addNotification: (notification: NotificationItem) => void;
  markAsRead: (ids: number[]) => void;
  removeNotifications: (ids: number[]) => void;
  clearLastNotification: () => void;
  
  // Async / Logic
  connectSSE: (token: string) => void;
  disconnectSSE: () => void;
  fetchInitialData: () => Promise<void>;
}

const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      isPushEnabled: true, // Default true
      notifications: [],
      unreadCount: 0,
      lastNotification: null,
      eventSource: null,

      setPushEnabled: (enabled) => {
        set({ isPushEnabled: enabled });
        if (!enabled) {
          get().disconnectSSE();
        }
      },
      setNotifications: (notifications) => set({ notifications }),
      setUnreadCount: (count) => set({ unreadCount: count }),
      addNotification: (notification) =>
        set((state) => ({
          notifications: [notification, ...state.notifications],
          unreadCount: state.unreadCount + 1,
          lastNotification: notification,
        })),

      markAsRead: (ids) =>
        set((state) => {
          let decreased = 0;
          const newNotis = state.notifications.map((n) => {
            if (ids.includes(n.id) && !n.isRead) {
              decreased++;
              return { ...n, isRead: true };
            }
            return n;
          });
          return {
            notifications: newNotis,
            unreadCount: Math.max(0, state.unreadCount - decreased),
          };
        }),
        

      removeNotifications: (ids) =>
        set((state) => {
           const newNotis = state.notifications.filter(n => !ids.includes(n.id));
           const removedUnread = state.notifications.filter(n => ids.includes(n.id) && !n.isRead).length;
           return {
               notifications: newNotis,
               unreadCount: Math.max(0, state.unreadCount - removedUnread)
           };
        }),
        
      clearLastNotification: () => set({ lastNotification: null }),

      connectSSE: (token: string) => {
        const { isPushEnabled, eventSource } = get();
        if (!isPushEnabled || eventSource) return;

        // DEBUG: Check token and URL
        console.log("Attempting SSE Connect with Token:", token ? `${token.substring(0, 10)}...` : "None");
        const url = getSSESubscribeUrl(token);
        console.log("Full SSE URL:", url);
        
        const es = new EventSource(url);

        es.onopen = () => {
            console.log("SSE Connected");
        };

        es.onmessage = (event) => {
            // Heartbeat or dummy data
            if(event.data === "connect completed") return;
            
            try {
                const data = JSON.parse(event.data) as NotificationItem;
                console.log("SSE Msg:", data);
                get().addNotification(data);
            } catch (e) {
                console.error("SSE Parse Error:", e);
            }
        };

        es.onerror = (err) => {
            console.error("SSE Error:", err);
            es.close();
            set({ eventSource: null });
            // Reconnection logic could go here or rely on component retry
        };

        set({ eventSource: es });
      },

      disconnectSSE: () => {
        const { eventSource } = get();
        if (eventSource) {
          eventSource.close();
          set({ eventSource: null });
          console.log("SSE Disconnected");
        }
      },
      
      fetchInitialData: async () => {
          try {
              const [listRes, countRes] = await Promise.all([
                  getNotifications(),
                  getUnreadCount()
              ]);
              if(listRes.data && countRes.data) {
                  set({ 
                      notifications: listRes.data.contents,
                      unreadCount: countRes.data.notificationCount 
                  });
              }
          } catch(e: any) {
              // Backend might be missing (404) or Auth failed (401)
              if (e.response && (e.response.status === 404 || e.response.status === 401)) {
                 console.warn("Notification API not available (404/401). Real-time features might not work.");
              } else {
                 console.error(e);
              }
          }
      }
    }),
    {
      name: "notification-storage",
      partialize: (state) => ({ isPushEnabled: state.isPushEnabled }), // Only persist setting
    }
  )
);

export default useNotificationStore;
