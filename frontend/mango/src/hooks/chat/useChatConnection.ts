import { Client, type IMessage } from "@stomp/stompjs";
import { useCallback, useEffect, useRef, useState } from "react";
import SockJS from "sockjs-client";
import useAuthStore from "../../store/auth/useAuthStore";
import type { ReceiveMessageType } from "../useChatRoom";

interface UseChatConnectionProps {
    roomId: number;
    onMessageReceived: (message: ReceiveMessageType) => void;
    onSystemEvent?: (status: string, winnerId?: number, winnerNickname?: string) => void;
    onErrorBlock?: (retryAfter: number) => void;
    onErrorMessage?: (errorMsg: string) => void;
}

const useChatConnection = ({
    roomId,
    onMessageReceived,
    onSystemEvent,
    onErrorBlock,
    onErrorMessage,
}: UseChatConnectionProps) => {
    const { accessToken, login } = useAuthStore();
    const clientRef = useRef<Client | null>(null);
    const [connected, setConnected] = useState(false);

    const onMessageReceivedRef = useRef(onMessageReceived);
    const onSystemEventRef = useRef(onSystemEvent);
    const onErrorBlockRef = useRef(onErrorBlock);
    const onErrorMessageRef = useRef(onErrorMessage);

    useEffect(() => {
        onMessageReceivedRef.current = onMessageReceived;
        onSystemEventRef.current = onSystemEvent;
        onErrorBlockRef.current = onErrorBlock;
        onErrorMessageRef.current = onErrorMessage;
    }, [onMessageReceived, onSystemEvent, onErrorBlock, onErrorMessage]);

    const SERVER_URL = `${import.meta.env.VITE_API_BASE_URL}ws-stomp`;
    const PUB_ENDPOINT = `/publish/chat/room/${roomId}`;
    const SUB_ENDPOINT = `/subscribe/auctions/${roomId}`;
    const SUB_ERROR = "/user/queue/errors";

    const connect = useCallback(async () => {
        if (!accessToken || clientRef.current) return;

        const client = new Client({
            webSocketFactory: () => new SockJS(`${SERVER_URL}?token=${accessToken}`),
            reconnectDelay: 5000,
            onConnect: () => {
                setConnected(true);

                client.subscribe(SUB_ENDPOINT, (message: IMessage) => {
                    const data: ReceiveMessageType = JSON.parse(message.body);

                    if (onMessageReceivedRef.current) {
                        onMessageReceivedRef.current(data);
                    }

                    if (data.type === "SYSTEM_EVENT") {
                        if (data.status && onSystemEventRef.current) {
                            onSystemEventRef.current(data.status, data.senderId, data.nickname);
                        }
                    }
                });

                client.subscribe(SUB_ERROR, (message: IMessage) => {
                    const errorBody = JSON.parse(message.body);
                    if (errorBody.retryAfter) {
                        if (onErrorBlockRef.current)
                            onErrorBlockRef.current(errorBody.retryAfter);
                    } else {
                        if (onErrorMessageRef.current)
                            onErrorMessageRef.current(
                                errorBody.message || "오류가 발생했습니다."
                            );
                    }
                });
            },
            onWebSocketError: async () => {
                await login();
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
        (payload: { content: string }) => {
            if (!clientRef.current?.connected) return;

            clientRef.current.publish({
                destination: PUB_ENDPOINT,
                body: JSON.stringify(payload),
            });
        },
        [PUB_ENDPOINT]
    );

    useEffect(() => {
        connect();
        return () => disconnect();
    }, [connect, disconnect]);

    return { clientRef, connected, sendMessage };
};

export default useChatConnection;
