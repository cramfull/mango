import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getSSESubscribeUrl, getNotifications, getUnreadCount } from "../../service/notification/fetchNotifications";
import type { NotificationItem } from "../../type/notification/notificationType";
import { fetchEventSource } from "@microsoft/fetch-event-source";

interface NotificationStore {
  // State
  isPushEnabled: boolean;
  notifications: NotificationItem[];
  unreadCount: number;
  lastNotification: NotificationItem | null; // For toast
  abortController: AbortController | null;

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

const formatNotificationMessage = (notification: NotificationItem): NotificationItem => {
    const { payload } = notification;
    if (!payload) return notification;
  
    let message = notification.message || "";
    
    // 1. Replace 'senderNickName'
    if (payload.senderNickName) {
      message = message.replace('senderNickName', payload.senderNickName);
    }
    
    // 2. Replace 'auctionTitle'
    // Backend message might contain 'auctionTitle' (with or without quotes in the placeholder, but usually the string has quotes around it: "'auctionTitle' ...")
    // We just replace the text auctionTitle.
    const title = payload.auctionTitle || payload.boardTitle; 
    if (title) {
        message = message.replace('auctionTitle', title);
    }

    // 3. Replace {회원} -> payload.userName
    if (message.includes('{회원}')) {
        const userName = payload.userName || "회원";
        message = message.replace('{회원}', userName);
    }
  
    return { ...notification, message };
  };

const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      isPushEnabled: true, // Default true
      notifications: [],
      unreadCount: 0,
      lastNotification: null,
      abortController: null,

      setPushEnabled: (enabled) => {
        set({ isPushEnabled: enabled });
        if (!enabled) {
          get().disconnectSSE();
        }
      },
      setNotifications: (notifications) => set({ 
        notifications: notifications.map(formatNotificationMessage) 
      }),
      setUnreadCount: (count) => set({ unreadCount: count }),
      addNotification: (notification) =>
        set((state) => ({
          notifications: [formatNotificationMessage(notification), ...state.notifications],
          unreadCount: state.unreadCount + 1,
          lastNotification: formatNotificationMessage(notification),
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

      connectSSE: async (token: string) => {
        const { isPushEnabled, abortController } = get();
        if (!isPushEnabled || abortController) return;

        console.log("Attempting SSE Connect (Header Auth)...");

        const ctrl = new AbortController();
        set({ abortController: ctrl });

        // token 없이 호출 -> URL만 가져옴 (토큰은 헤더에)
        const url = getSSESubscribeUrl(); 
        
        try {
            await fetchEventSource(url, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                signal: ctrl.signal,
                openWhenHidden: true, // 백그라운드에서도 유지
                async onopen(response) {
                    if (response.ok) {
                        console.log("SSE Connected");
                        return; 
                    }
                    if (response.status === 401) {
                         console.error("SSE 401 Unauthorized");
                         // 재시도 하지 않음
                         throw new Error("Unauthorized"); 
                    }
                    throw new Error(`Failed to connect: ${response.status}`);
                },
                onmessage(msg) {
                    if (msg.data === "connect completed") return;
                    try {
                        const data = JSON.parse(msg.data) as NotificationItem;
                        console.log("SSE Msg:", data);
                        get().addNotification(data);
                    } catch (e) {
                        console.error("SSE Parse Error:", e);
                    }
                },
                onclose() {
                    console.log("SSE Closed by server");
                    set({ abortController: null });
                },
                onerror(err) {
                    console.error("SSE Error:", err);
                    // 401 등으로 명시적 throw한 경우 재시도 중단
                    if (err instanceof Error && err.message === "Unauthorized") {
                        set({ abortController: null });
                        throw err; 
                    }
                    // 그 외에는 자동 재시도
                }
            });
        } catch (err) {
            console.error("SSE Connection Fatal Error:", err);
            set({ abortController: null });
        }
      },

      disconnectSSE: () => {
        const { abortController } = get();
        if (abortController) {
          abortController.abort();
          set({ abortController: null });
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
