import { useEffect } from "react";
import SnapContent from "../../components/snap/SnapContent";
import { useSnap } from "../../hooks/useSnap";
import { useInView } from "react-intersection-observer";

const SnapPage = () => {
  const { ref, inView } = useInView({
    rootMargin: "0px 0px 200% 0px", // 2개 화면 높이만큼 미리 불러오기
  });

  const {
    snapList: contents,
    fetchNextSnapPage,
    hasMoreSnaps,
    isFetchingMoreSnaps,
  } = useSnap();

  useEffect(() => {
    if (inView && hasMoreSnaps && !isFetchingMoreSnaps) {
      fetchNextSnapPage();
    }
  }, [inView, hasMoreSnaps, isFetchingMoreSnaps, fetchNextSnapPage]);

  if (!contents || contents.length === 0)
    return (
      <main className="w-full h-screen overflow-y-scroll overflow-x-hidden snap-y snap-mandatory bg-background-warm flex flex-col items-center scrollbar-hide">
        <section
          ref={ref}
          className="relative h-screen w-full lg:max-w-110 mx-auto bg-neutral-900/90 flex flex-col snap-start shrink-0 text-background-warm justify-center items-center"
        >
          <span className="text-xl">현재 스냅이 없습니다!</span>
        </section>
      </main>
    );

  return (
    <main className="w-full h-screen overflow-y-scroll overflow-x-hidden snap-y snap-mandatory bg-background-warm flex flex-col items-center scrollbar-hide">
      {contents?.map((content, index) => {
        // 각 타입에 따라 적절한 ID 추출 (safe access)
        const itemId =
          content.type === "AUCTION"
            ? (content.content as any)?.id
            : (content.content as any)?.boardId;

        // 인덱스가 전체 개수의 뒤에서 4번째(대략 17번째)일 때 ref를 할당하여 미리 불러오기 트리거
        const isPrefetchTrigger = contents.length > 5 && index === contents.length - 4;

        return (
          <SnapContent
            key={`${content.type}-${itemId || index}`}
            content={content}
            ref={isPrefetchTrigger ? ref : undefined}
          />
        );
      })}
      {/* 미리 불러오기를 위한 Sentinel 요소 */}
      <div ref={ref} className="h-10 w-full shrink-0" />
    </main>
  );
};

export default SnapPage;
