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
}

const ChatContainer = ({
  connected,
  messages,
  sendMessage,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  auctionStatus,
}: ChatContentProps) => {
  return (
    <section className="flex flex-col h-full border border-grayscale-light rounded-xl overflow-hidden">
      <ChatContent
        connected={connected}
        messages={messages}
        fetchNextPage={fetchNextPage}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        auctionStatus={auctionStatus}
      />
      <ChatInput sendMessage={sendMessage} />
    </section>
  );
};

export default ChatContainer;
