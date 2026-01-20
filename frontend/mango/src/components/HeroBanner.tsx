import { useEffect, useMemo, useRef, useState } from "react";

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
        img: "https://images.unsplash.com/photo-1582582621959-48d27397dc73?auto=format&fit=crop&w=1600&q=60",
        titleTop: "진행 예정인",
        titleMain: "HOT한 경매",
        emoji: "🔥",
      },
      {
        id: "h2",
        img: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1600&q=60",
        titleTop: "지금 바로",
        titleMain: "득템 찬스",
        emoji: "✨",
      },
      {
        id: "h3",
        img: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1600&q=60",
        titleTop: "오늘의",
        titleMain: "추천 아이템",
        emoji: "🛍️",
      },
    ],
    [],
  );

  const n = slides.length;

  const SLIDE_W = 80; // %
  const GAP = 24; // px
  const INTERVAL_MS = 4500;
  const DURATION_MS = 500;

  // [last, ...real, first]
  const loopSlides = useMemo(() => {
    if (n === 0) return [];
    return [slides[n - 1], ...slides, slides[0]];
  }, [slides, n]);

  // pos: 1..n (real), 0(last clone), n+1(first clone)
  const [pos, setPos] = useState(1);
  const [anim, setAnim] = useState(true);
  const timerRef = useRef<number | null>(null);

  const peek = (100 - SLIDE_W) / 2;

  const next = () => setPos((p) => p + 1);
  const prev = () => setPos((p) => p - 1);

  // 자동 슬라이드
  useEffect(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);

    timerRef.current = window.setInterval(() => {
      setPos((p) => p + 1);
    }, INTERVAL_MS);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  // clone → real 점프 처리 (transition 끝났을 때)
  const onEnd = () => {
    if (n === 0) return;

    if (pos === n + 1) {
      setAnim(false);
      setPos(1);
      requestAnimationFrame(() => requestAnimationFrame(() => setAnim(true)));
    }

    if (pos === 0) {
      setAnim(false);
      setPos(n);
      requestAnimationFrame(() => requestAnimationFrame(() => setAnim(true)));
    }
  };

  const trackTransform = `translateX(calc(-${pos * SLIDE_W}% - ${pos * GAP}px))`;

  return (
    <div className="relative">
      <div className="overflow-hidden">
        <div
          className={`flex ${anim ? `transition-transform ease-in-out` : ""}`}
          style={{
            transform: trackTransform,
            gap: `${GAP}px`,
            paddingLeft: `${peek}%`,
            paddingRight: `${peek}%`,
            transitionDuration: anim ? `${DURATION_MS}ms` : undefined,
          }}
          onTransitionEnd={onEnd}
        >
          {loopSlides.map((s, i) => {
            const dist = Math.abs(i - pos);
            const isCenter = dist === 0;

            return (
              <div
                key={`${s.id}-${i}`}
                className={[
                  "relative shrink-0 overflow-hidden rounded-md",
                  "transition-all duration-500 ease-in-out",
                  isCenter
                    ? "opacity-100 scale-100"
                    : "opacity-55 scale-[0.92]",
                ].join(" ")}
                style={{ width: `${SLIDE_W}%` }}
              >
                <div className="aspect-16/7 w-full">
                  <img
                    src={s.img}
                    alt="hero"
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                </div>

                <div className="absolute inset-0 bg-black/10" />

                {/* 텍스트는 중앙만 표시 */}
                {isCenter && (
                  <div className="absolute left-8 top-8 text-white drop-shadow">
                    <div className="text-2xl md:text-3xl font-extrabold leading-tight">
                      {s.titleTop}
                      <br />
                      {s.titleMain} {s.emoji ?? ""}
                    </div>
                  </div>
                )}

                {/* 페이지 표시도 중앙만 */}
                {isCenter && (
                  <div className="absolute right-6 bottom-4 rounded-full bg-black/45 px-3 py-1 text-xs text-white">
                    {((pos - 1 + n) % n) + 1} / {n}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 좌우 버튼 */}
      <button
        type="button"
        onClick={prev}
        className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 items-center justify-center rounded-full bg-white shadow"
        aria-label="prev"
      >
        ‹
      </button>

      <button
        type="button"
        onClick={next}
        className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 items-center justify-center rounded-full bg-white shadow"
        aria-label="next"
      >
        ›
      </button>
    </div>
  );
}
