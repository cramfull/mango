import { useEffect } from "react";
import useAuthStore from "../../store/auth/useAuthStore";
import useNotificationStore from "../../store/notification/useNotificationStore";


export default function NotificationListener() {
  const { accessToken, userType } = useAuthStore();
  const { isPushEnabled, connectSSE, disconnectSSE, fetchInitialData } = useNotificationStore();

  useEffect(() => {
    // Check if user is logged in
    if (userType === "User" && accessToken && isPushEnabled) {
      // Connect
      connectSSE(accessToken);

      // Also fetch initial data (unread count etc)
      fetchInitialData();

    } else {
      // Disconnect if logout or disabled
      disconnectSSE();
    }

    // Cleanup on unmount (or deps change)
    return () => {
      disconnectSSE();
    };
  }, [accessToken, userType, isPushEnabled]); 
  // connectSSE/disconnectSSE are stable refs from zustand ideally, but adding them to deps is fine.

  return null; // Invisible component
}
