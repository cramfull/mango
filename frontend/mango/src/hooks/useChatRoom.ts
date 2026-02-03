import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Client, type IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import useAuthStore from "../store/auth/useAuthStore";
import getChatHistory from "../service/auction/chat/fetchChatHistory";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { ContentType } from "../type/auction/chat/chatHistoryType";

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
}

interface UseChatRoomProps {
  roomId: number;
}

const useChatRoom = ({ roomId }: UseChatRoomProps) => {
  const { accessToken, login } = useAuthStore();

  const clientRef = useRef<Client | null>(null);
  const [messages, setMessages] = useState<ReceiveMessageType[]>([]);
  const [connected, setConnected] = useState(false);

  const SERVER_URL = `${import.meta.env.VITE_API_BASE_URL}/ws-stomp`; // STOMP 연결 엔드포인트
  const PUB_ENDPOINT = `/publish/chat/room/${roomId}`; // 메시지를 전송하기 위한 엔드포인트
  const SUB_ENDPOINT = `/subscribe/auctions/${roomId}`; // 메시지를 수신하기 위한 엔드포인트
  const SUB_ERROR = "/user/queue/errors";

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["chat", roomId],
      queryFn: async ({ pageParam }) =>
        await getChatHistory(roomId, 35, pageParam),
      initialPageParam: 0,
      getNextPageParam: (lastPage) =>
        lastPage.cursor.hasNext ? lastPage.cursor.nextCursorId : undefined,
    });

  const history = useMemo<ContentType[]>(() => {
    if (!data) return [];

    return [...data.pages]
      .reverse() // 페이지 순서 뒤집기
      .flatMap((page) => page.contents);
  }, [data]);

  useEffect(() => {
    if (!history.length) return;

    setMessages(
      history.map((item) => ({
        messageId: item.messageId,
        senderId: item.senderId,
        nickname: item.nickname,
        content: item.content,
        createdAt: item.createdAt,
        isSeller: item.isSeller,
      })),
    );
  }, [history]);

  const connect = useCallback(async () => {
    if (!accessToken || clientRef.current) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(`${SERVER_URL}?token=${accessToken}`),

      reconnectDelay: 5000,

      onConnect: () => {
        setConnected(true);

        client.subscribe(SUB_ENDPOINT, (message: IMessage) => {
          const data: ReceiveMessageType = JSON.parse(message.body);
          setMessages((prev) => [...prev, data]);
        });
        client.subscribe(SUB_ERROR, () => {
          alert("채팅이 너무 빠릅니다!");
        });
      },

      onWebSocketError: async () => {
        await login(); // refresh
      },

      onWebSocketClose: () => {
        setConnected(false);
      },
    });

    client.activate();
    clientRef.current = client;
  }, [accessToken, login, SUB_ENDPOINT]);

  const disconnect = useCallback(() => {
    clientRef.current?.deactivate();
    clientRef.current = null;
    setConnected(false);
  }, []);

  const sendMessage = useCallback(
    (payload: SendMessageType) => {
      if (!clientRef.current?.connected) return;

      clientRef.current.publish({
        destination: PUB_ENDPOINT,
        body: JSON.stringify(payload),
      });
    },
    [PUB_ENDPOINT],
  );

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return {
    connect,
    disconnect,
    sendMessage,
    messages,
    connected,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};

export default useChatRoom;
