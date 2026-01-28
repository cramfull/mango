import BottomSheet from "../../components/bottomSheet/BottomSheet";
import ChatContent from "../../components/chat/ChatContent";
import ChatInput from "../../components/chat/ChatInput";
import { useChatRoom } from "../../hooks/useChatRoom";

const ChatPage = () => {
  const actionId = 1;
  const {
    connected,
    messages,
    sendMessage,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useChatRoom({
    roomId: actionId,
  });

  return (
    <BottomSheet>
      <BottomSheet.Header>Title</BottomSheet.Header>
      <BottomSheet.Content>
        <ChatContent
          connected={connected}
          messages={messages}
          fetchNextPage={fetchNextPage}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
        />
      </BottomSheet.Content>
      <BottomSheet.Footer>
        <ChatInput sendMessage={sendMessage} />
      </BottomSheet.Footer>
    </BottomSheet>
  );
};

export default ChatPage;
