import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Button from "../components/buttons/Button";

import Header from "../components/header/Header";
import BottomNav from "../components/nav/BottomNav";
import buyPromo from "../assets/buy.svg";
import byePromo from "../assets/bye.svg";
import HeroBanner from "../components/HeroBanner";
import SnapCard from "../components/snap/SnapCard";
import SystemModal from "../components/modal/SystemModal";
import { useQuery } from "@tanstack/react-query";
import { getBoardList } from "../service/core/boards/fetchBoardList";
import CarouselGrid from "../components/board/CarouselGrid";
import type { CommunityPost } from "../components/board/BoardPostCard";

const MainPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  useEffect(() => {
    if (location.state?.syncSuccess) {
      setIsSyncModalOpen(true);
      // 상태를 소모했으므로 클리어 (뒤로가기 시 다시 뜨지 않게)
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  const { data: buyData } = useQuery({
    queryKey: ["mainBoards", "buy"],
    queryFn: () => getBoardList("buy", "latest"),
    select: (res) => res.data?.contents ?? [],
  });

  const { data: byeData } = useQuery({
    queryKey: ["mainBoards", "bye"],
    queryFn: () => getBoardList("bye", "latest"),
    select: (res) => res.data?.contents ?? [],
  });

  const mapToCommunityPost = (it: any): CommunityPost => ({
    id: it.boardId,
    title: it.title,
    img:
      it.thumbnailUrl && !it.thumbnailUrl.startsWith("http")
        ? `https://${it.thumbnailUrl}`
        : it.thumbnailUrl || "/mango.svg",
    created_at: it.createdAt,
    view_count: it.viewCount,
    popularityScore: it.popularityScore,
    categoryId: it.category?.id ?? null,
    categoryName: it.category?.name ?? null,
    writer: it.writer
      ? {
        id: it.writer.userId,
        nickname: it.writer.nickname,
        profileImage: it.writer.profileImage,
      }
      : undefined,
  });

  const buyPosts = (buyData || []).map(mapToCommunityPost);
  const byePosts = (byeData || []).map(mapToCommunityPost);

  const handlePostClick = (_type: "buy" | "bye", id: number) => {
    navigate(`/board/detail/${id}`);
  };

  return (
    <div className="min-h-screen pb-10 bg-white text-black">
      <SystemModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        title="계정 통합 완료"
        content="성공적으로 계정이 통합되었습니다. 이제 기존 정보를 그대로 사용하실 수 있습니다."
      />
      <Header />
      {/* Hero */}
      <section className="mt-6 w-full overflow-hidden">
        <HeroBanner />
      </section>

      {/* 오늘의 Snap */}
      <SectionTitle
        title="오늘의 Snap"
        className="mt-8 md:mt-12 lg:mt-16 xl:mt-20"
      />
      <section className="max-w-6xl mx-auto mt-4 px-4 md:px-8 md:mt-8 lg:px-12 xl:px-16">
        <SnapCard />
      </section>

      <main className="flex flex-col gap-20 mx-auto max-w-5xl px-4 md:px-12">
        <div>
          {/* 오늘의 살까말까 */}
          <SectionTitle title="오늘의 살까말까" className="mt-20" />

          <section className="mt-1 md:mt-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
            <PromoCard
              tone="yellow"
              title="살까말까 고민하고 있는 사람들에게 해답을 주세요!"
              buttonText="살까말까 전체보기"
              onClick={() => navigate("/board/buy")}
            />

            <div className="md:col-span-8 relative px-4 md:px-12">
              <CarouselGrid
                posts={buyPosts}
                type="buy"
                onPostClick={(p) => handlePostClick("buy", p.id)}
              />
            </div>
          </section>
        </div>

        <div>
          {/* 오늘의 버릴까말까 */}
          <SectionTitle title="오늘의 버릴까말까" className="mt-10" />

          <section className="mt-2 md:mt-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
            <PromoCard
              tone="orange"
              title="버릴까말까 고민하고 있는 사람들에게 해답을 주세요!"
              buttonText="버릴까말까 전체보기"
              onClick={() => navigate("/board/bye")}
            />

            <div className="md:col-span-8 relative px-4 md:px-12">
              <CarouselGrid
                posts={byePosts}
                type="bye"
                onPostClick={(p) => handlePostClick("bye", p.id)}
              />
            </div>
          </section>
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
  onClick,
}: {
  tone: "yellow" | "orange";
  title: string;
  buttonText: string;
  onClick?: () => void;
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
          <div className="mt-4">
            <Button
              onClick={onClick}
              variant="default"
              size="md"
              className="whitespace-nowrap overflow-hidden"
            >
              {buttonText} →
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
