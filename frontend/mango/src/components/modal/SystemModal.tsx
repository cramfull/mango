import Button from "../buttons/Button";

interface SystemModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: string;
  buttonText?: string;
}

const SystemModal = ({
  isOpen,
  onClose,
  title,
  content,
  buttonText = "확인",
}: SystemModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      {/* 배경 오버레이 */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* 모달 창 */}
      <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 text-center">
          <h2 className="text-xl font-bold text-grayscale-dark mb-2">{title}</h2>
          <p className="text-grayscale-default whitespace-pre-wrap">{content}</p>
        </div>
        
        <div className="p-4 bg-grayscale-light/10 border-t border-grayscale-border flex justify-center">
          <Button onClick={onClose} className="w-full">
            {buttonText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SystemModal;
