import { useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";

interface LinkButtonProps {
  title?: string;
  url?: string;
  className?: string;
  imgSize?: string;
}

interface ShareModalProps {
  onClose: () => void;
  title?: string;
  url?: string;
}

const ShareModal = ({ onClose, title, url }: ShareModalProps) => {
  const shareUrl = url || window.location.href;
  const displayTitle = title || document.title;
  const [showQR, setShowQR] = useState(false);

  return createPortal(
    <div
      className="fixed inset-0 z-100 bg-black/40 flex items-end lg:items-center justify-center transition-opacity duration-300"
      onClick={onClose} // 바깥 클릭
    >
      <div
        className="w-full max-w-lg rounded-t-3xl lg:rounded-3xl bg-white p-6 pb-10 lg:pb-8 animate-in slide-in-from-bottom lg:slide-in-from-bottom-0 lg:zoom-in-95 duration-300 shadow-2xl"
        onClick={(e) => e.stopPropagation()} // 내부 클릭 방지
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-grayscale-dark">공유하기</h3>
          <button onClick={onClose} className="p-1 hover:bg-grayscale-light/20 rounded-full transition-colors">
            <img src="/icons/common/closeIcon.svg" alt="close" className="w-6 h-6" />
          </button>
        </div>

        {/* 링크 정보 카드 또는 QR 코드 영역 */}
        <div className="min-h-[140px] flex flex-col justify-center transition-all duration-300">
          {!showQR ? (
            <div className="flex items-center gap-3 p-4 border border-grayscale-border rounded-xl bg-grayscale-light/5 mb-2 shadow-sm">
              {/* 왼쪽 아이콘 */}
              <div className="w-12 h-12 shrink-0 border border-grayscale-border rounded-lg flex items-center justify-center bg-white shadow-sm">
                <img src="/icons/common/linkIcon.svg" alt="link" className="w-6 h-6 opacity-60" />
              </div>

              {/* 중앙 텍스트 */}
              <div className="flex-1 min-w-0 text-left">
                <p className="text-sm font-bold text-grayscale-dark truncate mb-1">
                  {displayTitle}
                </p>
                <p className="text-xs text-grayscale-default truncate font-medium">
                  {shareUrl}
                </p>
              </div>

              {/* 오른쪽 버튼들 */}
              <div className="flex items-center gap-2">
                <button
                  className="w-10 h-10 border border-grayscale-border rounded-lg flex items-center justify-center bg-white hover:bg-grayscale-light/20 shadow-sm transition-all active:scale-95 group"
                  onClick={() => setShowQR(true)}
                  aria-label="Show QR Code"
                >
                  <div className="grid grid-cols-2 gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                    <div className="w-1.5 h-1.5 bg-grayscale-dark rounded-[1px]" />
                    <div className="w-1.5 h-1.5 bg-grayscale-dark rounded-[1px]" />
                    <div className="w-1.5 h-1.5 bg-grayscale-dark rounded-[1px]" />
                    <div className="w-1.5 h-1.5 bg-grayscale-dark rounded-[1px]" />
                  </div>
                </button>
                <button
                  className="w-10 h-10 border border-grayscale-border rounded-lg flex items-center justify-center bg-white hover:bg-grayscale-light/20 shadow-sm transition-all active:scale-95 group"
                  onClick={() => {
                    navigator.clipboard.writeText(shareUrl);
                    alert("링크가 복사되었습니다.");
                  }}
                  aria-label="Copy Link"
                >
                  <img src="/icons/common/linkIcon.svg" alt="copy" className="w-5 h-5 opacity-60 group-hover:opacity-100 transition-opacity" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 mb-2 py-2">
              <div className="p-5 bg-white border border-grayscale-border rounded-2xl shadow-md">
                <QRCodeSVG value={shareUrl} size={180} />
              </div>
              <button
                onClick={() => setShowQR(false)}
                className="text-sm font-bold text-primary-accent hover:underline flex items-center gap-1 transition-all"
              >
                <span>←</span> 링크 정보로 돌아가기
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

const LinkButton = ({ title, url, className }: LinkButtonProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)} className={`shrink-0 ${className}`}>
        <img src="/icons/common/linkIcon.svg" alt="share link" />
      </button>

      {open && (
        <ShareModal
          onClose={() => setOpen(false)}
          title={title}
          url={url}
        />
      )}
    </>
  );
};

export default LinkButton;