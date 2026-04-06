import { useState, useEffect, useRef } from "react";
import type { SendMessageType } from "../../hooks/useChatRoom";

interface ChatInputProps {
  sendMessage: (payload: SendMessageType) => void;
  blockedUntil?: Date | null;
}

const ChatInput = ({ sendMessage, blockedUntil }: ChatInputProps) => {
  const [message, setMessage] = useState<SendMessageType>({
    content: "",
  });
  const [remainingTime, setRemainingTime] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!blockedUntil) return;

    const updateTimer = () => {
      const now = new Date();
      const diff = Math.ceil((blockedUntil.getTime() - now.getTime()) / 1000);
      setRemainingTime(diff > 0 ? diff : 0);
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, [blockedUntil]);

  const adjustHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 300)}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let newValue = e.target.value;
    if (newValue.length > 100) {
      newValue = newValue.slice(0, 100);
    }
    setMessage({ content: newValue });
    adjustHeight();
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.content.trim() || remainingTime > 0) return;

    sendMessage(message);
    setMessage({ content: "" });

    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex gap-2 w-full px-3 py-4 items-start">
      <div className="flex-1 flex flex-col">
        <textarea
          ref={textareaRef}
          value={message.content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={remainingTime > 0 ? `${remainingTime}초 후 전송 가능합니다` : "메세지를 입력해주세요"}
          maxLength={100}
          disabled={remainingTime > 0}
          rows={1}
          className="w-full border border-grayscale-light p-2 rounded-md outline-none disabled:bg-grayscale-bg resize-none overflow-hidden scrollbar-hide min-h-[40px] max-h-[300px]"
        />
        <div className="flex justify-end items-center gap-2 mt-1">
          {message.content.length >= 100 && (
            <span className="text-xs text-red-500 font-medium animate-pulse">
              100자까지 입력 가능합니다!
            </span>
          )}
          <span className={`text-xs ${message.content.length >= 100 ? "text-red-500 font-bold" : "text-gray-400"}`}>
            {message.content.length}/100
          </span>
        </div>
      </div>
      <button
        type="submit"
        className="shrink-0 disabled:opacity-50"
        disabled={remainingTime > 0}
      >
        {remainingTime > 0 ? (
          <span className="text-xs font-bold text-gray-500 whitespace-nowrap">
            {remainingTime}s
          </span>
        ) : (
          <img src="/icons/bottomSheet/chatSendIcon.svg" alt="send button" />
        )}
      </button>
    </form>
  );
};

export default ChatInput;
