// import ChatContent from "./ChatContent";

const ChatContainer = () => {
  return (
    <section className="sticky top-30 flex flex-col p-4 m-10 h-100 justify-between items-center border border-grayscale-light rounded-xl">
      {/* <ChatContent  /> */}
      <form className="flex w-full gap-2">
        <input
          type="text"
          placeholder="메세지를 입력해주세요"
          className="flex-1 border border-grayscale-light p-2 rounded-md outline-none"
        />
        <button type="submit" className="shrink-0">
          <img src="/icons/bottomSheet/chatSendIcon.svg" alt="send button" />
        </button>
      </form>
    </section>
  );
};

export default ChatContainer;
