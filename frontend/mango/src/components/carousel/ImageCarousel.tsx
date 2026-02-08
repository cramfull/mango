import { useState } from "react";
import type { AuctionType } from "../../type/auction/auctions/auctionType";
import type { MediaResType } from "../../type/media/mediaType";

// import ReactPlayer from "react-player";
// import Hls from "hls.js";
import VideoPlayer from "./VideoPlayer";
import { normalizeUrl, handleImgError, emptyImageSvg } from "../../utils/urlUtils";

type ImageCarouselProps = {
  media: MediaResType[];
  auctionStatus: AuctionType;
  enableAutoPlay?: boolean;
  errorFallback?: string;
};

const ImageCarousel = ({
  media,
  auctionStatus,
  enableAutoPlay = false,
  errorFallback = emptyImageSvg,
}: ImageCarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // 데이터가 없을 경우를 대비한 방어 코드
  if (!media || media.length === 0)
    return (
      <div className="w-full aspect-square flex items-center justify-center bg-grayscale-light/10 overflow-hidden">
        <img
          src={emptyImageSvg}
          alt="No Image"
          className="w-full h-full object-contain opacity-50"
        />
      </div>
    );

  const handleIndicator = (index: number) => {
    setCurrentIndex(index);
  };

  const prevSlide = () => {
    setCurrentIndex((prev: number) => (prev === 0 ? media.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev: number) => (prev + 1) % media.length);
  };

  return (
    <div className="relative w-full aspect-square overflow-hidden">
      {/* 이미지 */}
      <div
        className="h-full w-full flex transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {media.map((item, index) => {
          // 비디오인데 mediaUrl이 없거나 썸네일이 없는 경우 (처리 중)
          // 이미지는 데이터 구조상 thumbnailUrl이 항상 null이므로 mediaUrl 존재 여부로 판단
          const isProcessing = !item.mediaUrl || (item.type === "VIDEO" && !item.thumbnailUrl);

          return (
            <div
              key={item.mediaId}
              className="w-full h-full shrink-0 flex items-center justify-center"
            >
              {isProcessing ? (
                // 처리 중일 때 placeholder 이미지 표시 (꽉 차게)
                <img
                  src={normalizeUrl(null)}
                  alt="Processing..."
                  className="w-full h-full object-cover opacity-50 bg-grayscale-dark"
                  onError={handleImgError}
                />
              ) : item.type === "IMAGE" ? (
                <img
                  src={normalizeUrl(item.mediaUrl)}
                  alt={`media-${item.mediaId}`}
                  className="w-full h-full object-contain bg-grayscale-dark"
                  onError={(e) => handleImgError(e, errorFallback)}
                />
              ) : (
                <VideoPlayer
                  src={normalizeUrl(item.mediaUrl)}
                  type="m3u8"
                  playing={enableAutoPlay ? index === currentIndex : undefined}
                />
              )}
            </div>
          );
        })}
      </div>

      {auctionStatus === "READY" && (
        <div className="absolute inset-0 flex justify-center items-center bg-black/30 text-primary-main text-6xl font-bold overflow-auto pointer-events-none">
          COMING SOON!!
        </div>
      )}

      {auctionStatus === "SOLD" && (
        <div className="absolute inset-0 flex justify-center items-center bg-black/30 text-primary-main text-6xl font-bold overflow-auto pointer-events-none">
          SOLD OUT!!
        </div>
      )}

      {auctionStatus === "EXPIRED" && (
        <div className="absolute inset-0 flex flex-col gap-2 justify-center items-center bg-black/30 text-primary-main text-6xl font-bold md:flex-row md:gap-4 overflow-auto pointer-events-none">
          <span>
            종료된
          </span>
          <span>
            경매입니다.
          </span>
        </div>
      )}

      {/* 좌측 화살표 */}
      {media.length > 1 && (
        <button
          onClick={prevSlide}
          className="absolute left-2 top-1/2 -translate-y-1/2 bg-grayscale-dark/40 text-white size-8 rounded-full flex items-center justify-center"
        >
          <img
            src="/icons/common/leftArrowIcon.svg"
            alt="left arrow"
            className="mr-0.5"
          />
        </button>
      )}

      {/* 우측 화살표 */}
      {media.length > 1 && (
        <button
          onClick={nextSlide}
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-grayscale-dark/40 text-white size-8 rounded-full flex items-center justify-center"
        >
          <img
            src="/icons/common/rightArrowIcon.svg"
            alt="right arrow"
            className="ml-0.5"
          />
        </button>
      )}

      {/* 하단 인디케이터 */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
        {media.map((_, index) => (
          <span
            key={index}
            onClick={() => handleIndicator(index)}
            className={`size-2 rounded-full ${index === currentIndex ? "bg-white" : "bg-white/50"
              }`}
          />
        ))}
      </div>
    </div>
  );
};

export default ImageCarousel;
