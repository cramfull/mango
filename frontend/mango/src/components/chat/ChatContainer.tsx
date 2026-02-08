import type {
  ReceiveMessageType,
  SendMessageType,
} from "../../hooks/useChatRoom";
import type { AuctionType } from "../../type/auction/auctions/auctionType";
import ChatContent from "./ChatContent";
import ChatInput from "./ChatInput";

interface ChatContentProps {
  connected: boolean;
  messages: ReceiveMessageType[];
  sendMessage: (payload: SendMessageType) => void;
  fetchNextPage: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage: boolean;
  auctionStatus: AuctionType;
  blockedUntil?: Date | null;
}

const ChatContainer = ({
  connected,
  messages,
  sendMessage,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  auctionStatus,
  blockedUntil,
}: ChatContentProps) => {
  return (
    <section className="flex flex-col h-full border border-grayscale-light rounded-xl overflow-hidden min-h-0">
      <ChatContent
        connected={connected}
        messages={messages}
        fetchNextPage={fetchNextPage}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        auctionStatus={auctionStatus}
      />
      <ChatInput sendMessage={sendMessage} blockedUntil={blockedUntil} />
    </section>
  );
};

export default ChatContainer;
