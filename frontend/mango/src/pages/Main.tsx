import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Button from "../components/buttons/Button";
import PostButton from "../components/buttons/PostButton";
import Header from "../components/header/Header";
import BottomNav from "../components/nav/BottomNav";
import buyPromo from "../assets/buy.svg";
import byePromo from "../assets/bye.svg";
import HeroBanner from "../components/HeroBanner";
// import SnapCard from "../components/snap/SnapCard";
import SystemModal from "../components/modal/SystemModal";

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

  return (
    <div className="min-h-screen bg-white text-black">
      <SystemModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        title="계정 통합 완료"
        content="성공적으로 계정이 통합되었습니다. 이제 기존 정보를 그대로 사용하실 수 있습니다."
      />
      <Header />

      <main className="mx-auto max-w-5xl px-4 md:px-12 lg:px-24">
        {/* Hero */}
        <section className="mt-6">
          <HeroBanner />
        </section>

        {/* 오늘의 경매 */}
        <SectionTitle title="오늘의 경매" className="mt-6 md:mt-10" />

        <section className="mt-4">
          {/* <AuctionSection
            liveItems={todayAuctionsRight}
            upcomingItems={todayAuctionsLeft}
            onPrevLive={() => {}}
            onNextLive={() => {}}
            onPrevUpcoming={() => {}}
            onNextUpcoming={() => {}}
            onJoin={(item) => {
              // TODO: 입찰/참여 액션
              navigate(`/auction/detail/${item.id}`);
            }}
          /> */}
        </section>

        {/* 오늘의 Snap */}
        <SectionTitle title="오늘의 Snap" className="mt-8 md:mt-12" />

        <section className="mt-4 px-4 md:px-0">{/* <SnapCard /> */}</section>
        {/* 오늘의 살까말까 */}
        <SectionTitle title="오늘의 살까말까" className="mt-12" />

        <section className="mt-1 md:mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          <PromoCard
            tone="yellow"
            title="살까말까 고민하고 있는 사람들에게 해답을 주세요!"
            buttonText="살까말까 전체보기"
          />

          <div className="md:col-span-8 relative px-4 md:px-12">
            {/* <CarouselGrid cards={boardCards} /> */}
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
            {/* <CarouselGrid cards={boardCards} /> */}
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
