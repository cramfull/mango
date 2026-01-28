import { useState } from "react";
import type { SendMessageType } from "../../hooks/useChatRoom";

interface ChatInputProps {
  sendMessage: (payload: SendMessageType) => void;
}

const ChatInput = ({ sendMessage }: ChatInputProps) => {
  const [message, setMessage] = useState<SendMessageType>({
    content: "",
  });
  return (
    <div className="flex gap-2 px-3 py-4">
      <input
        type="text"
        value={message.content}
        onChange={(e) => setMessage({ content: e.target.value })}
        placeholder="메세지를 입력해주세요"
        className="flex-1 border border-grayscale-light p-2 ml-2 rounded-md outline-none"
      />
      <button
        className="shrink-0"
        onClick={() => {
          sendMessage(message);
          setMessage({ content: "" });
        }}
      >
        <img src="/icons/bottomSheet/chatSendIcon.svg" alt="send button" />
      </button>
    </div>
  );
};

export default ChatInput;
