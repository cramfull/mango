import { useEffect, useMemo, useRef } from "react";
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

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      // Container height changed (likely due to input expansion)
      // Force scroll to bottom to "push" content up
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: "instant",
        });
      }
    });

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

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
