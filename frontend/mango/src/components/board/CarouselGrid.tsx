import React from "react";
import BoardPostCard from "./BoardPostCard";
import type { CommunityPost } from "./BoardPostCard";

interface Props {
  posts: CommunityPost[];
  onPostClick: (post: CommunityPost) => void;
  type?: "buy" | "bye";
}

const CarouselGrid: React.FC<Props> = ({ posts, onPostClick, type = "buy" }) => {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isAnimating, setIsAnimating] = React.useState(false);

  // Chunk posts into 2x2 grid pages (Max 12 posts = 3 pages)
  const chunks = React.useMemo(() => {
    const limited = posts.slice(0, 12);
    const result = [];
    for (let i = 0; i < limited.length; i += 4) {
      result.push(limited.slice(i, i + 4));
    }
    return result;
  }, [posts]);

  const n = chunks.length;

  // Infinite loop slides: [Last, ...Original, First]
  const loopChunks = React.useMemo(() => {
    if (n <= 1) return chunks;
    return [chunks[n - 1], ...chunks, chunks[0]];
  }, [chunks, n]);

  // Reset index when posts change
  React.useEffect(() => {
    if (n > 1) {
      setCurrentIndex(1); // Start at the first real page
    } else {
      setCurrentIndex(0); // Start at index 0 for 1 page
    }
    setIsAnimating(false);
  }, [posts]);

  const handleNext = () => {
    if (n <= 1 || isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => prev + 1);
  };

  const handlePrev = () => {
    if (n <= 1 || isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => prev - 1);
  };

  const handleTransitionEnd = () => {
    if (n <= 1) return;

    if (currentIndex >= n + 1) {
      setIsAnimating(false);
      setCurrentIndex(1);
    } else if (currentIndex <= 0) {
      setIsAnimating(false);
      setCurrentIndex(n);
    } else {
      setIsAnimating(false);
    }
  };

  if (n === 0) return null;

  return (
    <div className="group relative w-full">
      {/* Wrapper to clip the sliding content */}
      <div className="overflow-hidden">
        {/* Container for sliding */}
        <div
          className={`flex w-full ${isAnimating ? "transition-transform duration-500 ease-in-out" : ""}`}
          style={{
            transform: `translateX(-${currentIndex * 100}%)`,
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {loopChunks.map((chunk, pageIdx) => (
            <div
              key={pageIdx}
              className="grid w-full shrink-0 grid-cols-2 grid-rows-2 gap-3 px-1"
            >
              {chunk.map((post) => (
                <BoardPostCard
                  key={post.id}
                  post={post}
                  type={type}
                  onClick={onPostClick}
                  className="w-full"
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Buttons */}
      {n > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            className="absolute -left-5 md:-left-10 top-1/2 -translate-y-1/2 z-10 opacity-0 transition-opacity group-hover:opacity-100 hidden md:block"
            aria-label="이전"
          >
            <svg
              width="36"
              height="36"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="18" cy="18" r="17.5" fill="white" stroke="#E7E7E7" />
              <path
                d="M20.75 10.5L13.25 18L20.75 25.5"
                stroke="black"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="absolute -right-5 md:-right-10 top-1/2 -translate-y-1/2 z-10 opacity-0 transition-opacity group-hover:opacity-100 hidden md:block"
            aria-label="다음"
          >
            <svg
              width="36"
              height="36"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="18" cy="18" r="17.5" fill="white" stroke="#E7E7E7" />
              <path
                d="M15.25 10.5L22.75 18L15.25 25.5"
                stroke="black"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </>
      )}
    </div>
  );
};

export default CarouselGrid;
