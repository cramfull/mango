import useBottomSheetStore from "../../store/bottomSheet/useBottomSheetStore";

interface BottomSheetProps {
  children: React.ReactNode;
}

const BottomSheet = ({ children, className = "" }: BottomSheetProps & { className?: string }) => {
  return (
    <section
      className={`fixed flex flex-col inset-x-0 bottom-0 bg-white max-h-[80vh] rounded-t-2xl touch-none transition-transform z-10 ${className}`}
      role="dialog"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </section>
  );
};

const BottomSheetHeader = ({ children }: BottomSheetProps) => {
  const { isOpened, openBottomSheet, closeBottomSheet } = useBottomSheetStore();
  return (
    <div
      onClick={() => {
        if (isOpened) {
          closeBottomSheet();
        } else {
          openBottomSheet();
        }
      }}
      className="px-4 border border-transparent border-b-grayscale-border cursor-pointer"
    >
      <div className="flex justify-center py-4">
        <div className="w-15 h-1 bg-grayscale-light rounded-xl"></div>
      </div>
      <h1 className="text-left text-xl font-bold p-3">{children}</h1>
    </div>
  );
};

const BottomSheetContent = ({ children }: BottomSheetProps) => {
  const { isOpened } = useBottomSheetStore();

  return (
    <div
      className={`p-4 scrollbar-hide ${isOpened ? "h-screen translate-y-0 overflow-y-auto" : "h-10 translate-y-2 overflow-hidden"}`}
    >
      {children}
    </div>
  );
};

const BottomSheetFooter = ({ children }: BottomSheetProps) => {
  return <div>{children}</div>;
};

BottomSheet.Header = BottomSheetHeader;
BottomSheet.Content = BottomSheetContent;
BottomSheet.Footer = BottomSheetFooter;

export default BottomSheet;
