import { useEffect, useMemo, useRef, useState } from "react";
import ArrowButton from "./buttons/ArrowButton";

type HeroSlide = {
  id: string;
  img: string;
  titleTop: string;
  titleMain: string;
  emoji?: string;
};

export default function HeroBanner() {
  const slides: HeroSlide[] = useMemo(
    () => [
      {
        id: "h1",
        img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&q=60",
        titleTop: "진행 예정인",
        titleMain: "HOT한 경매",
        emoji: "🔥",
      },
      {
        id: "h2",
        img: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1600&q=60",
        titleTop: "이 물건,",
        titleMain: "살까 말까?",
        emoji: "🤔",
      },
      {
        id: "h3",
        img: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1600&q=60",
        titleTop: "버리기 전에",
        titleMain: "한 번 물어보기",
        emoji: "👥💬",
      },
    ],
    [],
  );

  const SLIDE_W = 60;
  const PEEK_W = 20;
  const GAP = 16;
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
      <div className="overflow-hidden">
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
                className={[
                  "relative shrink-0 overflow-hidden rounded-sm",
                ].join(" ")}
                style={{
                  width: `${SLIDE_W}%`,
                }}
              >
                <div className="aspect-16/8 w-full">
                  <img
                    src={slide.img}
                    alt="hero"
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                </div>

                <div className="absolute inset-0 bg-linear-to-t from-black/30 to-transparent" />

                {isCenter && (
                  <>
                    <div className="absolute left-3 top-3 md:left-6 md:top-6 text-white">
                      <div className="text-lg md:text-3xl font-semibold leading-tight text-left">
                        {slide.titleTop}
                        <br />
                        {slide.titleMain} {slide.emoji ?? ""}
                      </div>
                    </div>

                    <div className="absolute right-2 bottom-2 md:right-4 md:bottom-4 rounded-full bg-black/50 backdrop-blur-sm px-3 py-1.5 text-xs text-white">
                      <span className="font-bold">
                        {((currentIndex - 1 + n) % n) + 1}
                      </span>
                      <span className="opacity-60 font-normal"> / {n}</span>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 좌우 버튼 */}
      <ArrowButton dir="left" onClick={prev} />
      <ArrowButton dir="right" onClick={next} />
    </div>
  );
}
