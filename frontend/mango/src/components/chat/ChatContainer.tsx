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
    <section className="sticky top-30 flex flex-col m-10 h-100 justify-between items-center border border-grayscale-light rounded-xl">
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
