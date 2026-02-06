import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import auctionBanner from "../assets/banner/auctionBanner.svg";
import buyBanner from "../assets/banner/buyBanner.svg";
import byeBanner from "../assets/banner/byeBanner.svg";
import rightArrowIcon from "/icons/common/rightArrowIcon.svg";

type HeroSlide = {
  id: string;
  img: string;
  title: string;
  subtitle: string;
  textColor: string;
  showArrow?: boolean;
  path: string;
};

export default function HeroBanner() {
  const navigate = useNavigate();
  const slides: HeroSlide[] = useMemo(
    () => [
      {
        id: "h1",
        img: auctionBanner,
        title: "망설이지 말고\n경매 입찰할 시간",
        subtitle: "실시간으로 떨어지는 가격,\n두근두근 눈치싸움!",
        textColor: "#463F34",
        path: "/auction",
      },
      {
        id: "h2",
        img: buyBanner,
        title: "장바구니에 담고,\n결제는 못하고 있다면?",
        subtitle: "살까말까 게시판에 물어보기",
        textColor: "#FFFFFF",
        showArrow: true,
        path: "/board/buy",
      },
      {
        id: "h3",
        img: byeBanner,
        title: "쓸 곳은 없는데\n버리기는 아까워요",
        subtitle: "버릴까말까 게시판에 물어보기",
        textColor: "#FFFFFF",
        showArrow: true,
        path: "/board/bye",
      },
    ],
    [],
  );

  const SLIDE_W = 75;
  const PEEK_W = 12.5;
  const GAP = 20;
  const INTERVAL_MS = 4500;
  const DURATION_MS = 600;

  const n = slides.length;

  // 무한 루프를 위한 클론 추가 [마지막, ...원본, 첫번째]
  const [loopSlides, setLoopSlides] = useState([
    slides[n - 1],
    ...slides,
    slides[0],
  ]);
  const [currentIndex, setCurrentIndex] = useState(1); // 실제 첫 슬라이드에서 시작
  const [isAnimating, setIsAnimating] = useState(true);
  const timerRef = useRef<number | null>(null);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = window.setInterval(() => {
      setIsAnimating(true);
      setCurrentIndex((prev) => prev + 1);
    }, INTERVAL_MS);
  };

  const next = () => {
    startTimer();
    setIsAnimating(true);
    setCurrentIndex((prev) => prev + 1);
  };

  const prev = () => {
    startTimer();
    setIsAnimating(true);
    setCurrentIndex((prev) => prev - 1);
  };

  // 자동 슬라이드
  useEffect(() => {
    startTimer();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // 클론 위치에서 실제 위치로 점프
  useEffect(() => {
    // 첫 번째 클론(맨 끝)에 도달
    if (currentIndex === n + 1) {
      setTimeout(() => {
        setIsAnimating(false);
        setCurrentIndex(1);
        setLoopSlides([slides[n - 1], ...slides, slides[0]]);
      }, DURATION_MS);
    }
    // 마지막 클론(맨 앞)에 도달
    else if (currentIndex === 0) {
      setTimeout(() => {
        setIsAnimating(false);
        setCurrentIndex(n);
        setLoopSlides([slides[n - 1], ...slides, slides[0]]);
      }, DURATION_MS);
    }
  }, [currentIndex, n, slides]);

  // transform 계산
  const offsetPercent = PEEK_W;
  const trackTransform = `translateX(calc(-${currentIndex * SLIDE_W}% - ${currentIndex * GAP}px + ${offsetPercent}%))`;

  return (
    <div className="relative w-full">
      <div className="overflow-visible">
        <div
          className={
            isAnimating ? "flex transition-transform ease-in-out" : "flex"
          }
          style={{
            transform: trackTransform,
            gap: `${GAP}px`,
            transitionDuration: isAnimating ? `${DURATION_MS}ms` : "0ms",
          }}
        >
          {loopSlides.map((slide, index) => {
            const isCenter = index === currentIndex;

            return (
              <div
                key={`${slide.id}-${index}`}
                onClick={() => isCenter && navigate(slide.path)}
                className={[
                  "relative shrink-0 overflow-hidden rounded-md",
                  !isCenter && "opacity-40",
                  isCenter && "cursor-pointer",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{
                  width: `${SLIDE_W}%`,
                }}
              >
                <div className="w-full aspect-4/3 md:aspect-4/2 lg:aspect-auto lg:h-[360px]">
                  <img
                    src={slide.img}
                    alt="hero"
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                </div>

                {isCenter && (
                  <div className="absolute inset-0 bg-black/10 transition-opacity duration-300" />
                )}

                {isCenter && (
                  <div 
                    className="absolute left-4 top-20 sm:left-10 sm:top-30 md:left-20 md:top-25 lg:left-20 lg:top-25"
                    style={{ color: slide.textColor }}
                  >
                    {/* Title */}
                    <h2 
                      className="text-[18px] sm:text-[24px] md:text-[32px] text-left font-bold leading-tight whitespace-pre-line mb-1 sm:mb-2 md:mb-3"
                    >
                      {slide.title}
                    </h2>
                    
                    {/* Subtitle with optional arrow */}
                    <div className="flex items-center gap-1 sm:gap-2">
                      <p 
                        className="text-[12px] sm:text-[14px] md:text-[16px] text-left font-normal leading-tight whitespace-pre-line"
                      >
                        {slide.subtitle}
                      </p>
                      {slide.showArrow && (
                        <img 
                          src={rightArrowIcon} 
                          alt="arrow" 
                          className="w-2.5 h-2.5 sm:w-4 sm:h-4 flex-shrink-0"
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Fixed Navigation UI - Outside the sliding track */}
      <div className="absolute right-[14.5%] bottom-4 md:right-[15.5%] md:bottom-8 flex items-center gap-2 z-10 select-none">
        {/* Page Indicator */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md text-xs text-white border border-white/10">
          <span className="font-bold">{((currentIndex - 1 + n) % n) + 1}</span>
          <span className="opacity-60">/</span>
          <span className="opacity-60">{n}</span>
        </div>

        {/* Prev Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            prev();
          }}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-md text-white border border-white/10 hover:bg-black/60 transition-colors cursor-pointer"
          aria-label="Previous"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        {/* Next Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            next();
          }}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-md text-white border border-white/10 hover:bg-black/60 transition-colors cursor-pointer"
          aria-label="Next"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
