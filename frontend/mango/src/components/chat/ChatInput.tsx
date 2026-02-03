import { useState } from "react";
import type { SendMessageType } from "../../hooks/useChatRoom";

interface ChatInputProps {
  sendMessage: (payload: SendMessageType) => void;
}

const ChatInput = ({ sendMessage }: ChatInputProps) => {
  const [message, setMessage] = useState<SendMessageType>({
    content: "",
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.content.trim()) return;

    sendMessage(message);
    setMessage({ content: "" });
  };

  return (
    <form onSubmit={onSubmit} className="flex gap-2 w-full px-3 py-4">
      <input
        type="text"
        value={message.content}
        onChange={(e) => setMessage({ content: e.target.value })}
        placeholder="메세지를 입력해주세요"
        maxLength={100}
        className="flex-1 border border-grayscale-light p-2 ml-2 rounded-md outline-none"
      />
      <button type="submit" className="shrink-0">
        <img src="/icons/bottomSheet/chatSendIcon.svg" alt="send button" />
      </button>
    </form>
  );
};

export default ChatInput;
