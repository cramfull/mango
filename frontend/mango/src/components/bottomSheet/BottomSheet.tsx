import { useState } from "react";
import ChatContent from "../chat/ChatContent";

const BottomSheet = () => {
  const [isOpened, setIsOpened] = useState(false);

  return (
    <section
      className="fixed flex flex-col inset-x-0 bottom-0 bg-white max-h-[80vh] rounded-t-2xl touch-none transition-transform z-10"
      role="dialog"
      onClick={(e) => e.stopPropagation()}
    >
      {/** bottom sheet header */}
      <div
        onClick={() => {
          if (isOpened) {
            setIsOpened(false);
          } else {
            setIsOpened(true);
          }
        }}
        className="px-4 border border-transparent border-b-grayscale-border cursor-pointer"
      >
        <div className="flex justify-center py-4">
          <div className="w-15 h-1 bg-grayscale-light rounded-xl"></div>
        </div>
        <h1 className="text-left text-xl font-bold p-3">title</h1>
      </div>

      {/** bottom sheet content */}
      <div
        className={`p-4 scrollbar-hide transition-[height,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
        will-change-[height,transform]
        ${isOpened ? "h-screen translate-y-0 overflow-y-auto" : "h-10 translate-y-2 overflow-hidden"}`}
      >
        <ChatContent />
      </div>

      {/** chatting input */}
      <form className="flex gap-2 px-3 py-4">
        <input
          type="text"
          placeholder="메세지를 입력해주세요"
          className="flex-1 border border-grayscale-light p-2 ml-2 rounded-md outline-none"
        />
        <button type="submit" className="shrink-0">
          <img src="/icons/bottomSheet/chatSendIcon.svg" alt="send button" />
        </button>
      </form>
    </section>
  );
};

export default BottomSheet;
