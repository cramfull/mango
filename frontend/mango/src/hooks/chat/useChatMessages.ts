import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo, useState, useCallback } from "react";
import getChatHistory from "../../service/auction/chat/fetchChatHistory";
import type { ContentType } from "../../type/auction/chat/chatHistoryType";
import type { ReceiveMessageType } from "../useChatRoom";

const useChatMessages = (roomId: number) => {
    const [realTimeMessages, setRealTimeMessages] = useState<ReceiveMessageType[]>(
        []
    );

    const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
        useInfiniteQuery({
            queryKey: ["chat", roomId],
            queryFn: async ({ pageParam }) =>
                await getChatHistory(roomId, 35, pageParam),
            initialPageParam: 0,
            getNextPageParam: (lastPage) =>
                lastPage.cursor.hasNext ? lastPage.cursor.nextCursorId : undefined,
        });

    const history = useMemo<ReceiveMessageType[]>(() => {
        if (!data) return [];

        return [...data.pages]
            .reverse()
            .flatMap((page) => page.contents)
            .map((item: ContentType) => ({
                messageId: item.messageId,
                senderId: item.senderId,
                nickname: item.nickname,
                content: item.content,
                createdAt: item.createdAt,
                isSeller: item.isSeller,
                type: "TALK",
            }));
    }, [data]);

    // Merge history and real-time messages
    const messages = useMemo(
        () => [...history, ...realTimeMessages],
        [history, realTimeMessages]
    );

    const addMessage = useCallback((newMessage: ReceiveMessageType) => {
        setRealTimeMessages((prev) => [...prev, newMessage]);
    }, []);

    return {
        messages,
        addMessage,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    };
};

export default useChatMessages;
