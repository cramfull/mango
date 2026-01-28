import { useState } from "react";
import type { AuctionType } from "../../type/auction/auctions/auctionType";

type ImageCarouselProps = {
  images: string[];
  auctionStatus: AuctionType;
};

const ImageCarousel = ({ images, auctionStatus }: ImageCarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleIndicator = (index: number) => {
    setCurrentIndex(index);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <div className="relative w-full aspect-square overflow-hidden">
      {/* 이미지 */}
      <div
        className="h-full flex transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {images.map((img, index) => (
          <img
            key={index}
            src={img}
            alt={`product-${index}`}
            className="w-full shrink-0 object-cover"
          />
        ))}
      </div>

      {auctionStatus === "ready" && (
        <div className="absolute inset-0 flex justify-center items-center bg-black/30 text-primary-main text-6xl font-bold overflow-auto">
          COMING SOON!!
        </div>
      )}

      {/* 좌측 화살표 */}
      {images.length > 1 && (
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
      {images.length > 1 && (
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
        {images.map((_, index) => (
          <span
            key={index}
            onClick={() => handleIndicator(index)}
            className={`size-2 rounded-full ${
              index === currentIndex ? "bg-white" : "bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default ImageCarousel;
