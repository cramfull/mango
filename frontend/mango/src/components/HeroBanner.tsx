import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

type HeroSlide = {
  id: string;
  img: string;
  titleTop: string;
  titleMain: string;
  emoji?: string;
  path: string;
};

export default function HeroBanner() {
  const navigate = useNavigate();
  const slides: HeroSlide[] = useMemo(
    () => [
      {
        id: "h1",
        img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&q=60",
        titleTop: "진행 예정인",
        titleMain: "HOT한 경매",
        emoji: "🔥",
        path: "/auction",
      },
      {
        id: "h2",
        img: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1600&q=60",
        titleTop: "이 물건,",
        titleMain: "살까 말까?",
        emoji: "🤔",
        path: "/board/buy",
      },
      {
        id: "h3",
        img: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1600&q=60",
        titleTop: "버리기 전에",
        titleMain: "한 번 물어보기",
        emoji: "👥💬",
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

  const next = () => {
    setIsAnimating(true);
    setCurrentIndex((prev) => prev + 1);
  };

  const prev = () => {
    setIsAnimating(true);
    setCurrentIndex((prev) => prev - 1);
  };

  // 자동 슬라이드
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = window.setInterval(() => {
      next();
    }, INTERVAL_MS);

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
                  <div className="absolute left-6 top-6 md:left-10 md:top-10 text-white drop-shadow-md">
                    <div className="text-xl md:text-3xl font-extrabold leading-tight text-left">
                      {slide.titleTop}
                      <br />
                      {slide.titleMain} {slide.emoji ?? ""}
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
