import authClient from "../authClient";
import type { NotificationListRes, NotificationCountRes } from "../../type/notification/notificationType";
import type Response from "../../type/response";

const NOTIFICATION_URL = "/core/api/v1/notifications";

/**
 * 알림 목록 조회
 */
export const getNotifications = async () => {
  const res = await authClient.get<Response<NotificationListRes>>(NOTIFICATION_URL);
  return res.data;
};

/**
 * 안 읽은 알림 개수 조회
 */
export const getUnreadCount = async () => {
  const res = await authClient.get<Response<NotificationCountRes>>(`${NOTIFICATION_URL}/counts`);
  return res.data;
};

/**
 * 알림 삭제
 */
export const deleteNotifications = async (notificationIds: number[]) => {
  const res = await authClient.delete<Response<{ message: string }>>(NOTIFICATION_URL, {
    data: { notificationIds },
  });
  return res.data;
};

/**
 * 알림 읽음 처리
 */
export const readNotifications = async (notificationIds: number[]) => {
  const res = await authClient.patch<Response<{ message: string }>>(NOTIFICATION_URL, {
    notificationIds,
  });
  return res.data;
};

/**
 * SSE 구독 URL 반환 (직접 EventSource 사용 시)
 */
export const getSSESubscribeUrl = (token?: string) => {
    // Note: This often implies using the base URL + path.
    // Since we use a proxy or authClient with baseURL, we need to construct the absolute URL or relative if handled by proxy.
    // Assuming authClient's baseURL is set in .env or config.
    const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
    // Check if baseUrl ends with /
    const normalizedBase = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
    let url = `${normalizedBase}${NOTIFICATION_URL}/subscribe`;
    if (token) {
        url += `?token=${encodeURIComponent(token)}`;
    }
    return url;
};
