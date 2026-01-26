import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/buttons/Button";

type BoardType = "buy" | "bye";

interface PreviewProps {
  url: string;
  file: File;
}

const BoardUploadPage = () => {
  const navigate = useNavigate();

  const [isDisabled, setIsDisabled] = useState(true);

  const [boardType, setBoardType] = useState<BoardType>("buy");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // 이미지 미리보기
  const [previewList, setPreviewList] = useState<PreviewProps[]>([]);

  useEffect(() => {
    const ok = previewList.length > 0 && !!title.trim() && !!content.trim();
    setIsDisabled(!ok);
  }, [previewList.length, title, content]);

  // 언마운트/전체 교체 시 메모리 해제
  useEffect(() => {
    return () => {
      previewList.forEach((p) => URL.revokeObjectURL(p.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddPreview = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newPreview: PreviewProps[] = [];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const isImage = f.type.startsWith("image/");
      if (!isImage) continue;

      newPreview.push({
        url: URL.createObjectURL(f),
        file: f,
      });
    }

    setPreviewList((prev) => {
      // 기존 + 신규 합쳐서 최대 5개
      const merged = [...prev, ...newPreview].slice(0, 5);
      // 초과로 잘린 애들은 메모리 해제
      const overflow = [...prev, ...newPreview].slice(5);
      overflow.forEach((p) => URL.revokeObjectURL(p.url));
      return merged;
    });

    // 같은 파일 다시 선택 가능하게 초기화
    e.currentTarget.value = "";
  };

  const handleDeletePreview = (idx: number) => {
    setPreviewList((prev) => {
      URL.revokeObjectURL(prev[idx].url);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmit = () => {
    if (isDisabled) return;

    // TODO: API 연동
    // - 보낼 때는 previewList의 file들을 FormData로 묶어서 업로드
    // const form = new FormData();
    // previewList.forEach(p => form.append("images", p.file));
    // form.append("type", boardType);
    // form.append("title", title);
    // form.append("content", content);

    navigate(`/board/${boardType}`, {
      state: {
        newPost: {
          id: Date.now(),
          title,
          img: previewList[0]?.url ?? "/images/dummy.jpg",
          created_at: new Date().toISOString(),
          view_count: 0,
        },
      },
    });
  };

  return (
    <>
      <main className="px-6 flex min-h-[calc(100dvh-64px-80px)] flex-col items-center lg:py-4">
        <form
          className="w-full lg:max-w-150 flex-1"
          onSubmit={(e) => e.preventDefault()}
        >
          <section className="flex flex-col gap-4 py-3 font-bold border border-transparent border-b-grayscale-border">
            <h1 className="text-xl text-left">게시글 작성</h1>

            {/* 살말 선택 */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setBoardType("buy")}
                className={[
                  "rounded-full px-4 py-2 text-sm font-extrabold border transition",
                  boardType === "buy"
                    ? "bg-primary-accent text-white border-transparent"
                    : "bg-white text-grayscale-dark border-grayscale-light",
                ].join(" ")}
              >
                살까말까
              </button>

              <button
                type="button"
                onClick={() => setBoardType("bye")}
                className={[
                  "rounded-full px-4 py-2 text-sm font-extrabold border transition",
                  boardType === "bye"
                    ? "bg-primary-accent text-white border-transparent"
                    : "bg-white text-grayscale-dark border-grayscale-light",
                ].join(" ")}
              >
                버릴까말까
              </button>
            </div>

            {/* 이미지 업로드 영역 */}
            <div className="flex gap-3 overflow-x-auto">
              {/* 업로드 버튼 */}
              {previewList.length < 5 && (
                <label
                  htmlFor="previews"
                  className="flex items-center justify-center bg-grayscale-border size-20 rounded-sm border border-grayscale-border cursor-pointer shrink-0"
                >
                  <div>
                    <img
                      src="/icons/auction/upload/imageUploadIcon.svg"
                      alt="image upload"
                    />
                    <p className="tracking-widest text-grayscale-default">
                      {previewList.length}/5
                    </p>
                  </div>
                </label>
              )}

              {/* 미리보기 리스트 */}
              {previewList.map((item, index) => (
                <div
                  key={item.url}
                  className="relative size-20 rounded-sm border border-grayscale-border overflow-hidden shrink-0"
                >
                  <img
                    src={item.url}
                    alt="preview"
                    className="w-full h-full object-cover"
                  />

                  {/* 삭제 버튼 */}
                  <button
                    type="button"
                    onClick={() => handleDeletePreview(index)}
                    className="absolute top-1 right-1 size-5 flex items-center justify-center rounded-full bg-black/60 text-white text-xs"
                    aria-label="delete preview"
                  >
                    ✕
                  </button>
                </div>
              ))}

              <input
                type="file"
                id="previews"
                className="hidden"
                multiple
                accept="image/*"
                onChange={handleAddPreview}
              />
            </div>

            {/* 제목 */}
            <div className="flex flex-col gap-2">
              <label htmlFor="title" className="text-left">
                제목
              </label>
              <input
                id="title"
                type="text"
                value={title}
                placeholder="제목을 입력해주세요."
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => setTitle(e.currentTarget.value)}
              />
            </div>

            {/* 내용 */}
            <div className="flex flex-col gap-2">
              <label htmlFor="content" className="text-left">
                내용
              </label>
              <textarea
                id="content"
                value={content}
                placeholder="내용을 입력해주세요."
                className="p-3 h-35 resize-none border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => setContent(e.currentTarget.value)}
              />
            </div>
          </section>

          {/* 웹 버튼 */}
          <Button
            onClick={handleSubmit}
            className="hidden my-4 lg:block"
            disabled={isDisabled}
          >
            게시글 등록하기
          </Button>
        </form>
      </main>

      {/* 모바일 하단 고정 버튼 */}
      <div className="fixed inset-x-0 bottom-0 w-full lg:max-w-150 flex-1 pb-24 bg-white  p-4 lg:hidden">
        <Button onClick={handleSubmit} disabled={isDisabled}>
          게시글 등록하기
        </Button>
      </div>
    </>
  );
};

export default BoardUploadPage;
