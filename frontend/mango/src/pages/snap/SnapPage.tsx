import { useEffect } from "react";
import { getSnapList } from "../../service/snap/fetchSnap";
import SnapContent from "../../components/snap/SnapContent";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";

const SnapPage = () => {
  const { ref, inView } = useInView({
    rootMargin: "0px 0px 200% 0px", // 2개 화면 높이만큼 미리 불러오기
  });

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["snapList"],
      queryFn: async () => await getSnapList(),
      initialPageParam: 0,
      getNextPageParam: (lastPage, allPages) =>
        lastPage.count === 0 ? undefined : allPages.length,
      select: (data) => data.pages.flatMap((page) => page.contents),
    });

  const contents = data;

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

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
  );
};

export default SnapPage;
