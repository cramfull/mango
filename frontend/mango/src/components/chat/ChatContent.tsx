import { useEffect, useMemo, useRef, useLayoutEffect } from "react";
import type { ReceiveMessageType } from "../../hooks/useChatRoom";
import { useInView } from "react-intersection-observer";
import useAuthStore from "../../store/auth/useAuthStore";
import { jwtDecode } from "jwt-decode";
import type { AuctionType } from "../../type/auction/auctions/auctionType";

interface ChatContentProps {
  connected: boolean;
  messages: ReceiveMessageType[];
  fetchNextPage: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage: boolean;
  auctionStatus: AuctionType;
}

const ChatContent = ({
  connected,
  messages,
  fetchNextPage,
  hasNextPage,
  auctionStatus,
}: ChatContentProps) => {
  const { accessToken } = useAuthStore();
  const { ref, inView } = useInView();

  const userId = useMemo<number | null>(() => {
    if (!accessToken) return null;
    return jwtDecode<{ userId: number }>(accessToken).userId;
  }, [accessToken]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Scroll optimization refs
  const prevMessagesLengthRef = useRef(0);
  const isNearBottomRef = useRef(true);
  const prevScrollHeightRef = useRef(0);
  const prevFirstMessageIdRef = useRef<number | null>(null);

  // Scroll handler to track if user is near bottom
  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    // Check if user is within 50px of the bottom
    const isNear = scrollHeight - scrollTop - clientHeight < 50;
    isNearBottomRef.current = isNear;
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      // Only scroll to bottom on resize if user was already at bottom
      if (container && isNearBottomRef.current) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: "instant",
        });
      }
    });

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  // Smart scrolling logic
  useLayoutEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const currentScrollHeight = container.scrollHeight;
    const prevScrollHeight = prevScrollHeightRef.current;
    const prevLength = prevMessagesLengthRef.current;

    const currentFirstMessageId = messages.length > 0 ? messages[0].messageId : null;
    const prevFirstMessageId = prevFirstMessageIdRef.current;

    // 1. Initial Load (0 -> N messages)
    if (prevLength === 0 && messages.length > 0) {
      container.scrollTop = currentScrollHeight;
    }
    // 2. History Load (First message ID changed & length increased)
    // Using ID check is more reliable than scrollTop === 0
    else if (currentFirstMessageId !== prevFirstMessageId && messages.length > prevLength && prevLength > 0) {
      // Maintain visual position by adding the height difference to current scrollTop
      const heightDifference = currentScrollHeight - prevScrollHeight;
      container.scrollTop = container.scrollTop + heightDifference;
    }
    // 3. New Message Received (Messages appended)
    else if (messages.length > prevLength) {
      const lastMessage = messages[messages.length - 1];
      const isMyMessage = lastMessage && lastMessage.senderId === userId;

      // Auto-scroll if user was already near bottom OR if I sent the message
      if (isNearBottomRef.current || isMyMessage) {
        container.scrollTop = currentScrollHeight;
      }
    }

    // Update refs for next render
    prevMessagesLengthRef.current = messages.length;
    prevScrollHeightRef.current = currentScrollHeight;
    prevFirstMessageIdRef.current = currentFirstMessageId;
  }, [messages, userId]);

  useEffect(() => {
    if (!inView || !hasNextPage) return;

    const timer = setTimeout(() => {
      fetchNextPage();
    }, 500);

    return () => clearTimeout(timer); // cleanup 중요!
  }, [inView, hasNextPage, fetchNextPage]);

  const isEnded = auctionStatus === "SOLD" || auctionStatus === "EXPIRED";

  if (!connected && !isEnded)
    return (
      <div className="flex w-full h-full justify-center items-center p-2">
        채팅이 가능한 시간대가 아닙니다!
      </div>
    );

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 flex flex-col w-full px-6 mt-4 overflow-y-auto scrollbar-hide min-h-0"
    >
      {/* 👇 observer 대상 (맨 위에 있어야 함) */}
      <div ref={ref} className="py-2 text-center text-xs text-gray-400">
        {hasNextPage ? "로딩..." : ""}
      </div>
      <div className="flex flex-col gap-2">
        {messages.map((item, index) => (
          <div
            className="flex flex-col text-left"
            key={`messages-${index}`}
          >
            {item.type === "SYSTEM_EVENT" ? (
              <div className="flex justify-center my-2">
                <span className="text-sm text-grayscale-warm bg-grayscale-bg px-3 py-1 rounded-full">
                  {item.content}
                </span>
              </div>
            ) : item.isSeller ? (
              <p className="text-base break-all text-grayscale-dark">
                <span className="font-bold">
                  {`${item.nickname}(판매자)`}
                </span>
                <span className="font-normal">
                  {` ${item.content}`}
                </span>
              </p>
            ) : (
              <p
                className={`text-base break-all ${item.senderId === userId ? "text-grayscale-dark" : "text-grayscale-default"}`}
              >
                <span className="font-bold">{item.nickname}</span>
                <span className="font-normal">
                  {` ${item.content}`}
                </span>
              </p>
            )}
          </div>
        ))}
      </div>
      <div ref={bottomRef} className="h-2 shrink-0" />
    </div>
  );
};

export default ChatContent;
