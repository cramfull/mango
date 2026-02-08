import { useEffect } from "react";
import SnapContent from "../../components/snap/SnapContent";
import { useSnap } from "../../hooks/useSnap";
import { useInView } from "react-intersection-observer";
import { useLocation, useNavigate } from "react-router-dom";

const SnapPage = () => {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const { ref, inView } = useInView({
    rootMargin: "0px 0px 200% 0px", // 2개 화면 높이만큼 미리 불러오기
  });

  const {
    snapList: contents,
    fetchNextSnapPage,
    hasMoreSnaps,
    isFetchingMoreSnaps,
    isSnapsLoading,
  } = useSnap();

  useEffect(() => {
    if (inView && hasMoreSnaps && !isFetchingMoreSnaps) {
      fetchNextSnapPage();
    }
  }, [inView, hasMoreSnaps, isFetchingMoreSnaps, fetchNextSnapPage]);

  // Handle scrolling to hash after data loads
  useEffect(() => {
    if (hash && contents && contents.length > 0 && !isSnapsLoading) {
      const targetId = hash.replace("#", "");
      const element = document.getElementById(targetId);
      if (element) {
        // Use a small delay to let snap-start settle
        setTimeout(() => {
          element.scrollIntoView({ behavior: "auto", block: "start" });
        }, 100);
      }
    }
  }, [hash, contents, isSnapsLoading]);

  const handleBack = () => {
    navigate(-1);
  };

  const BackButton = (
    <button
      onClick={handleBack}
      className="fixed top-4 left-4 lg:top-10 lg:left-10 z-50 p-2 rounded-full bg-black/20 backdrop-blur-md text-white hover:bg-black/40 transition-all border border-white/10"
      aria-label="뒤로 가기"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M15 18L9 12L15 6"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );

  if (!contents || contents.length === 0)
    return (
      <div className="relative w-full h-screen">
        {BackButton}
        <main className="w-full h-screen overflow-y-scroll overflow-x-hidden snap-y snap-mandatory bg-background-warm flex flex-col items-center scrollbar-hide">
          <section
            ref={ref}
            className="relative h-screen w-full lg:max-w-110 mx-auto bg-neutral-900/90 flex flex-col snap-start shrink-0 text-background-warm justify-center items-center"
          >
            <span className="text-xl">현재 스냅이 없습니다!</span>
          </section>
        </main>
      </div>
    );

  return (
    <div className="relative w-full h-screen">
      {BackButton}
      <main
        className="w-full h-screen overflow-y-scroll overflow-x-hidden snap-y snap-mandatory bg-background-warm flex flex-col items-center scrollbar-hide"
        style={{ overscrollBehaviorY: "contain", isolation: "isolate" }}
      >
        {contents?.map((content, index) => {
          const itemId =
            content.type === "AUCTION"
              ? (content.content as any)?.id
              : (content.content as any)?.boardId;

          return (
            <SnapContent
              key={`${content.type}-${itemId || index}`}
              content={content}
            />
          );
        })}
        {/* 미리 불러오기를 위한 Sentinel 요소 */}
        <div ref={ref} className="h-10 w-full shrink-0" />
      </main>
    </div>
  );
};

export default SnapPage;
