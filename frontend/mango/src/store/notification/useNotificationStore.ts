import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getSSESubscribeUrl, getNotifications, getUnreadCount, deleteNotifications } from "../../service/notification/fetchNotifications";
import type { NotificationItem } from "../../type/notification/notificationType";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import { jwtDecode } from "jwt-decode";

interface NotificationStore {
  // State
  isPushEnabled: boolean;
  disabledAt: number | null;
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
      // Handle both "senderNickName" and "senderNickName" (formatting might vary)
      message = message.split('senderNickName').join(payload.senderNickName);
    }
    
    // 2. Replace 'auctionTitle' (including potential single quotes)
    // The placeholder in the enum is "'auctionTitle'". 
    // We should look for 'auctionTitle' first, and replacing it with the title.
    const title = payload.auctionTitle || payload.boardTitle; 
    if (title) {
        // If the message has 'auctionTitle' (with quotes), we replace the inner part
        // Result: 'MacBook Pro' -> user sees 'MacBook Pro'
        // If the backend sent: "'auctionTitle' 상품..." -> we want "'MacBook Pro' 상품..."
        message = message.split('auctionTitle').join(title);
    }

    // 3. Replace {회원}
    if (message.includes('{회원}')) {
        const userName = payload.userName || "회원";
        message = message.split('{회원}').join(userName);
    }
  
    return { ...notification, message };
  };

const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      isPushEnabled: true, // Default true
      disabledAt: null, // Track when it was turned off
      notifications: [],
      unreadCount: 0,
      lastNotification: null,
      abortController: null,

      setPushEnabled: async (enabled) => {
        const { disabledAt } = get();
        
        // 1. Turning OFF
        if (!enabled) {
          set({ isPushEnabled: false, disabledAt: Date.now() });
          get().disconnectSSE();
        } 
        // 2. Turning ON
        else {
          
          // If we have a record of when it was turned off, purge notifications from that window
          if (disabledAt) {
              try {
                  const res = await getNotifications();
                  if (res && res.data && res.data.contents) {
                      const idsToDelete = res.data.contents
                          .filter((n) => {
                              if (!n.createdAt) return false;
                              return new Date(n.createdAt).getTime() > disabledAt;
                          })
                          .map((n) => n.id);

                      if (idsToDelete.length > 0) {
                          console.log("Purging notifications received while off:", idsToDelete);
                          await deleteNotifications(idsToDelete);
                          // No need to update local state here because we haven't enabled it yet (so local state is likely stale/empty or will be refreshed)
                          // But strictly speaking, if we had old data, we might want to clean it, but usually fetchInitialData will overwrite.
                      }
                  }
              } catch (e) {
                  console.error("Failed to purge missed notifications:", e);
              }
              // Reset disabledAt after purging
              set({ disabledAt: null });
          }

          set({ isPushEnabled: true });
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

        // Record connection start time to filter out old notifications (backlog)
        const connectionStartTime = Date.now();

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
                    try {
                        const data = JSON.parse(msg.data) as NotificationItem;
                        console.log("SSE Msg:", data);

                        // 0. Filter Self-Notifications (e.g. I liked my own comment, or reply)
                        // If payload.senderId === myUserId, ignore.
                        const myUserId = token ? jwtDecode<{ userId: number }>(token).userId : null;
                        if (myUserId && data.payload?.senderId === myUserId) {
                             // Only strictly needed for interactions. 
                             // System notis (delivery etc) might not have senderId or senderId might be system (-1).
                             // Assuming senderId is user's ID. 
                             // User requirement: "If I liked my own comment..."
                             // This is generally safe to ignore self-triggered notis.
                             return;
                        }

                        // Filter out system messages
                        // Check if message content is related to connection
                        if (data.message && (
                            data.message.includes("connect completed") || 
                            data.message.includes("SSE Connected") ||
                            data.message.toLowerCase().includes("connect")
                        )) {
                            return;
                        }

                        // Filter out old notifications (Backlog from server)
                        // User wants to ignore messages that were generated while the setting was OFF.
                        // We check if the notification was created significantly before this connection started.
                        // Using a 1-minute buffer to account for clock skew/latency, but ignoring older history.
                        if (data.createdAt) {
                            const createdTime = new Date(data.createdAt).getTime();
                            // If created > 1 minute before connection started, ignore it.
                            if (createdTime < connectionStartTime - 60 * 1000) {
                                console.log("Ignoring old notification:", data.message, data.createdAt);
                                return;
                            }
                        }

                        get().addNotification(data);
                    } catch (e) {
                        // If it's not JSON, check raw string
                        if (msg.data.includes("connect completed")) return;
                        console.log("SSE Non-JSON Msg:", msg.data);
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
                      notifications: listRes.data.contents.map(formatNotificationMessage),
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
      partialize: (state) => ({ isPushEnabled: state.isPushEnabled, disabledAt: state.disabledAt }), // Persist setting and timestamp
    }
  )
);

export default useNotificationStore;
