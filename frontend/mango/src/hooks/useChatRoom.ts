import { useState, useCallback } from "react";
import useChatConnection from "./chat/useChatConnection";
import useChatMessages from "./chat/useChatMessages";

export interface SendMessageType {
  content: string;
}

export interface ReceiveMessageType {
  messageId: number;
  senderId: number;
  nickname: string;
  content: string;
  createdAt: string;
  isSeller: boolean;
  type?: "TALK" | "SYSTEM_EVENT";
  status?: string;
}

interface UseChatRoomProps {
  roomId: number;
  onSystemEvent?: (status: string, winnerId?: number, winnerNickname?: string) => void;
}

const useChatRoom = ({ roomId, onSystemEvent }: UseChatRoomProps) => {
  const [blockedUntil, setBlockedUntil] = useState<Date | null>(null);

  const {
    messages,
    addMessage,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useChatMessages(roomId);

  const handleMessageReceived = useCallback(
    (message: ReceiveMessageType) => {
      addMessage(message);
    },
    [addMessage]
  );

  const handleErrorBlock = useCallback((retryAfter: number) => {
    console.log("🕒 onErrorBlock called with:", retryAfter);
    const retryDate = new Date(Date.now() + retryAfter * 1000);
    setBlockedUntil(retryDate);
    alert(`채팅이 너무 빠릅니다! ${retryAfter}초 뒤에 다시 시도해주세요.`);
  }, []);

  const handleErrorMessage = useCallback((errorMsg: string) => {
    alert(errorMsg);
  }, []);

  const { connected, sendMessage: sendRawMessage } = useChatConnection({
    roomId,
    onMessageReceived: handleMessageReceived,
    onSystemEvent,
    onErrorBlock: handleErrorBlock,
    onErrorMessage: handleErrorMessage,
  });

  const sendMessage = useCallback(
    (payload: SendMessageType) => {
      sendRawMessage(payload);
    },
    [sendRawMessage]
  );

  return {
    connect: () => { }, // Deprecated or auto-managed by hook
    disconnect: () => { }, // Deprecated or auto-managed by hook
    sendMessage,
    messages,
    connected,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    blockedUntil,
  };
};

export default useChatRoom;
