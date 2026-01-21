import { useMemo } from "react";
import Button from "../components/buttons/Button";
import PostButton from "../components/buttons/PostButton";
import BottomNav from "../components/nav/BottomNav";
import VoteButtons from "../components/buttons/VoteButton";
import buyPromo from "../assets/buy.svg";
import byePromo from "../assets/bye.svg";

import HeroBanner from "../components/HeroBanner";
import CategoryButton from "../components/buttons/CategoryButton";
import ArrowButton from "../components/buttons/ArrowButton";

import AuctionSection from "../components/auction/AuctionSection";

import SnapPostCard from "../components/auction/snap/SnapPostCard";
import BoardPostCard from "../components/board/BoradPostCard";

type AuctionItem = {
  id: string;
  title: string;
  img: string;
  startPrice?: number;
  currentPrice?: number;
  timeText: string; // "02:00:02" 같은 표시용
  status: "scheduled" | "live";
};

type CardItem = {
  id: string;
  title: string;
  img: string;
  tags?: string[];
};

const MainPage = () => {
  const todayAuctionsLeft: AuctionItem[] = useMemo(
    () => [
      {
        id: "a1",
        title: "망고 신선도 99%...",
        img: "https://images.unsplash.com/photo-1519096845289-95806ee03a1a?auto=format&fit=crop&w=800&q=60",
        startPrice: 30000,
        timeText: "02:00:02",
        status: "scheduled",
      },
      {
        id: "a2",
        title: "애플망고 베트남산...",
        img: "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=800&q=60",
        startPrice: 30000,
        timeText: "02:00:02",
        status: "scheduled",
      },
    ],
    [],
  );

  const todayAuctionsRight: AuctionItem[] = useMemo(
    () => [
      {
        id: "b1",
        title: "망고 신선도 99%...",
        img: "https://images.unsplash.com/photo-1519096845289-95806ee03a1a?auto=format&fit=crop&w=800&q=60",
        currentPrice: 25000,
        startPrice: 30000,
        timeText: "지금 입찰하기",
        status: "live",
      },
      {
        id: "b2",
        title: "애플망고 베트남산...",
        img: "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=800&q=60",
        currentPrice: 25000,
        startPrice: 30000,
        timeText: "지금 입찰하기",
        status: "live",
      },
    ],
    [],
  );

  const snaps: CardItem[] = useMemo(
    () =>
      Array.from({ length: 6 }).map((_, i) => ({
        id: `s${i + 1}`,
        title: "제목이 들어갑니다.",
        img: "",
      })),
    [],
  );

  const boardCards: CardItem[] = useMemo(
    () => [
      {
        id: "c1",
        title: "다마고치 인...",
        img: "https://images.unsplash.com/photo-1615486364607-67cdbb7f8a64?auto=format&fit=crop&w=800&q=60",
      },
      {
        id: "c2",
        title: "다마고치 인...",
        img: "https://images.unsplash.com/photo-1615486364607-67cdbb7f8a64?auto=format&fit=crop&w=800&q=60",
      },
      {
        id: "c3",
        title: "다마고치 인...",
        img: "https://images.unsplash.com/photo-1615486364607-67cdbb7f8a64?auto=format&fit=crop&w=800&q=60",
      },
      {
        id: "c4",
        title: "다마고치 인...",
        img: "https://images.unsplash.com/photo-1615486364607-67cdbb7f8a64?auto=format&fit=crop&w=800&q=60",
      },
      {
        id: "c5",
        title: "다마고치 인...",
        img: "https://images.unsplash.com/photo-1615486364607-67cdbb7f8a64?auto=format&fit=crop&w=800&q=60",
      },
      {
        id: "c6",
        title: "다마고치 인...",
        img: "https://images.unsplash.com/photo-1615486364607-67cdbb7f8a64?auto=format&fit=crop&w=800&q=60",
      },
    ],
    [],
  );

  return (
    <div className="min-h-screen bg-white text-black">
      {/* 상단바는 나중에 nav 붙일거라서 자리만 */}
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-grayscale-light">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center">
              <img
                src="/icons/logo/orangeLogo.svg"
                alt="MANGO"
                className="h-7 w-auto"
              />
            </div>
            <div className="hidden md:flex items-center gap-2">
              <div className="w-105 h-10 rounded-full border border-grayscale-light px-4 flex items-center justify-between text-sm text-grayscale-warm">
                <span>텀블러 경매 나와라 뚝딱!</span>
                <span className="opacity-60">⌕</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4 text-xs md:text-sm text-grayscale-warm">
            <span
              className="hidden sm:inline cursor-pointer hover:text-black"
              onClick={() => {
                // TODO: 글쓰기 페이지 연결
                console.log("write");
              }}
            >
              경매 물품 등록
            </span>
            <span className="sm:inline hidden"> | </span>

            <span className="hidden sm:inline">로그인 / 회원가입</span>
          </div>
        </div>

        {/* 메뉴 라인 (나중에 네 nav로 교체) */}
        <div className="mx-auto max-w-6xl px-4 pb-3">
          <div className="flex items-center gap-3 md:gap-6 text-sm text-grayscale-warm">
            <span className="font-semibold text-black">☰ 카테고리</span>
            <span>경매</span>
            <span>살까말까</span>
            <span>버릴까말까</span>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 md:px-12 lg:px-24">
        {/* Hero */}
        <section className="mt-6">
          <HeroBanner />
        </section>

        {/* Category Bar (Hero와 분리) */}
        <section className="mt-5">
          <CategoryBar />
        </section>

        {/* 오늘의 경매 */}
        <SectionTitle title="오늘의 경매" className="mt-6 md:mt-10" />

        <section className="mt-4">
          <AuctionSection
            liveItems={todayAuctionsRight}
            upcomingItems={todayAuctionsLeft}
            onPrevLive={() => {}}
            onNextLive={() => {}}
            onPrevUpcoming={() => {}}
            onNextUpcoming={() => {}}
            onItemClick={(item) => {
              // TODO: 상세 이동 등
              console.log("auction click:", item.id);
            }}
            onJoin={(item) => {
              // TODO: 입찰/참여 액션
              console.log("join:", item.id);
            }}
          />
        </section>

        {/* 오늘의 Snap */}
        <SectionTitle title="오늘의 Snap" className="mt-8 md:mt-12" />

        <section className="mt-4">
          <div className="overflow-x-auto scroll-smooth">
            <div className="flex gap-3 pb-2">
              {snaps.slice(0, 6).map((s) => (
                <div
                  key={s.id}
                  className="shrink-0"
                  style={{ width: "clamp(120px, 18vw, 160px)" }}
                >
                  <SnapPostCard post={s} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 오늘의 살까말까 */}
        <SectionTitle title="오늘의 살까말까" className="mt-12" />

        <section className="mt-1 md:mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          <PromoCard
            tone="yellow"
            title="살까말까 고민하고 있는 사람들에게 해답을 주세요!"
            buttonText="살까말까 전체보기"
          />

          <div className="md:col-span-8 relative px-4 md:px-12">
            <CarouselGrid cards={boardCards} />
          </div>
        </section>

        {/* 오늘의 버릴까말까 */}
        <SectionTitle title="오늘의 버릴까말까" className="mt-12" />

        <section className="mt-2 md:mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          <PromoCard
            tone="orange"
            title="버릴까말까 고민하고 있는 사람들에게 해답을 주세요!"
            buttonText="버릴까말까 전체보기"
          />

          <div className="md:col-span-8 relative px-4 md:px-12">
            <CarouselGrid cards={boardCards} />
          </div>
        </section>

        {/* 플로팅 Post 버튼 (있다고 해서 배치만) */}
        <div className="fixed right-6 bottom-24 z-40">
          <PostButton defaultActive={false} className="lg:hidden" />
        </div>
      </main>

      {/* 하단 네비 */}
      <div className="fixed bottom-0 left-0 right-0 z-50">
        <BottomNav />
      </div>
    </div>
  );
};

export default MainPage;

/* -------------------- components (page-local) -------------------- */

const SectionTitle = ({
  title,
  className = "",
}: {
  title: string;
  className?: string;
}) => {
  return (
    <div className={`text-center ${className}`}>
      <h2 className="text-xl md:text-2xl font-extrabold">{title}</h2>
    </div>
  );
};

const PromoCard = ({
  tone,
  title,
  buttonText,
}: {
  tone: "yellow" | "orange";
  title: string;
  buttonText: string;
}) => {
  const promoImg = tone === "yellow" ? buyPromo : byePromo;

  return (
    <div className="md:col-span-4">
      <div className={`rounded-md overflow-hidden`}>
        {/* 이미지 영역 */}
        <div className="p-6 md:p-0">
          <img src={promoImg} alt={title} className="h-full w-auto" />
        </div>

        <div className="bg-white p-3 md:p-5">
          <div className="font-extrabold leading-snug">{title}</div>
          <div className="p-4 mt-4">
            <Button onClick={() => {}} variant="default" size="md">
              {buttonText} →
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CarouselGrid = ({ cards }: { cards: CardItem[] }) => {
  return (
    <div className="relative">
      <ArrowButton
        dir="left"
        onClick={() => {}}
        className="-left-12.5"
        ariaLabel="prev"
      />
      <ArrowButton
        dir="right"
        onClick={() => {}}
        className="-right-12.5"
        ariaLabel="next"
      />

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {cards.slice(0, 6).map((c) => (
          <BoardPostCard key={c.id} post={c}>
            <VoteButtons />
          </BoardPostCard>
        ))}
      </div>
    </div>
  );
};

/** ---- CATEGORY BAR (분리 섹션) ---- */
const CategoryBar = () => {
  const categories = [
    { id: "all", label: "모든 카테고리" },
    { id: "fashion", label: "👚 의류" },
    { id: "life", label: "🧺 생활용품" },
    { id: "digital", label: "💻 디지털 기기" },
    { id: "misc", label: "📚 잡화" },
    { id: "etc", label: "기타" },
  ];

  return (
    <div className="rounded-2xl border border-grayscale-light bg-white p-3">
      {/* ✅ 가운데 정렬 */}
      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((c) => (
          <CategoryButton
            key={c.id}
            label={c.label}
            onClick={() => {
              console.log("go:", c.id);
            }}
          />
        ))}
      </div>
    </div>
  );
};
