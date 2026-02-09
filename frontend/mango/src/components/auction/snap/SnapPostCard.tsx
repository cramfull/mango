export type SnapPost = {
  id: string | number;
  title: string;
  image?: string;
  author?: string;
};

type Props = {
  post: SnapPost;
  onClick?: (post: SnapPost) => void;
};

export default function SnapPostCard({ post, onClick }: Props) {
  return (
    <article
      className="overflow-hidden bg-white cursor-pointer"
      onClick={() => onClick?.(post)}
    >
      <div className="rounded-sm bg-grayscale-light aspect-2/3 w-full overflow-hidden flex items-center justify-center">
        {post.image ? (
          <img
            src={post.image}
            alt={post.title}
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <span className="text-sm text-grayscale-dark/60">이미지 없음</span>
        )}
      </div>

      <div className="mt-2">
        <h3 className="text-sm line-clamp-1">{post.title}</h3>
        {post.author && (
          <p className="mt-1 text-xs text-grayscale-dark/70">{post.author}</p>
        )}
      </div>
    </article>
  );
}
