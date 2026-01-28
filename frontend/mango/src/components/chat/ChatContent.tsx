import { useEffect, useMemo, useRef } from "react";
import type { ReceiveMessageType } from "../../hooks/useChatRoom";
import { useInView } from "react-intersection-observer";
import useAuthStore from "../../store/auth/useAuthStore";
import { jwtDecode } from "jwt-decode";

interface ChatContentProps {
  connected: boolean;
  messages: ReceiveMessageType[];
  fetchNextPage: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage: boolean;
}

const ChatContent = ({
  connected,
  messages,
  fetchNextPage,
  hasNextPage,
}: ChatContentProps) => {
  const { accessToken } = useAuthStore();
  const { ref, inView } = useInView();

  const userId = useMemo<number | null>(() => {
    if (!accessToken) return null;
    return jwtDecode<{ userId: number }>(accessToken).userId;
  }, [accessToken]);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!connected) return;
    bottomRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages, connected]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth", // 부드럽게
    });
  }, [messages]);

  useEffect(() => {
    if (!inView || !hasNextPage) return;

    const timer = setTimeout(() => {
      fetchNextPage();
    }, 500);

    return () => clearTimeout(timer); // cleanup 중요!
  }, [inView, hasNextPage, fetchNextPage]);

  if (!connected) return <div>연결되지 않았습니다!</div>;
  return (
    <div className="px-2">
      {/* 👇 observer 대상 */}
      <div ref={ref} className="py-2 text-center text-xs text-gray-400">
        {hasNextPage ? "로딩..." : ""}
      </div>
      <div>
        {messages.map((item, index) => (
          <h1
            style={{
              fontSize: 13,
              textAlign: "left",
            }}
            key={`messages-${index}`}
          >
            {item.isSeller ? (
              item.senderId === userId ? (
                <p className="text-base">
                  <span className="font-bold">*{item.nickname}</span>
                  {` ${item.content}`}
                </p>
              ) : (
                <p className="text-base">
                  <span className="font-bold">{item.nickname}</span>
                  {` ${item.content}`}
                </p>
              )
            ) : (
              <p className="text-base">
                <span className="font-bold">{item.nickname}</span>
                {` ${item.content}`}
              </p>
            )}
          </h1>
        ))}
      </div>
      <div ref={bottomRef} />
    </div>
  );
};

export default ChatContent;
