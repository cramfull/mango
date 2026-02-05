import { useEffect, useState } from "react";

interface LoadingModalProps {
    isOpen: boolean;
    message?: string;
    subMessage?: string;
}

const MediaUploadLoadingModal = ({
    isOpen,
    message = "파일을 업로드하는 중입니다...",
    subMessage = "잠시만 기다려주세요",
}: LoadingModalProps) => {
    const [shouldRender, setShouldRender] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setShouldRender(true);
            // Trigger animation after render
            setTimeout(() => setIsAnimating(true), 10);
        } else {
            // Fade out animation
            setIsAnimating(false);
            // Remove from DOM after animation
            const timer = setTimeout(() => setShouldRender(false), 200);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    if (!shouldRender) return null;

    return (
        <div
            className={`fixed inset-0 z-100 flex items-center justify-center p-4 transition-opacity duration-200 ${isAnimating ? "opacity-100" : "opacity-0"
                }`}
        >
            {/* 배경 오버레이 */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

            {/* 모달 창 */}
            <div className={`relative bg-white w-full max-w-sm rounded-2xl shadow-xl overflow-hidden transition-all duration-200 ${isAnimating ? "scale-100" : "scale-95"
                }`}>
                <div className="p-8 text-center flex flex-col items-center gap-4">
                    {/* 스피너 */}
                    <div className="relative w-16 h-16">
                        <div className="absolute inset-0 border-4 border-primary-main/20 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-primary-accent border-t-transparent rounded-full animate-spin"></div>
                    </div>

                    {/* 메시지 */}
                    <div className="flex flex-col gap-2">
                        <h2 className="text-xl font-bold text-grayscale-dark">{message}</h2>
                        <p className="text-sm text-grayscale-default">{subMessage}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MediaUploadLoadingModal;
