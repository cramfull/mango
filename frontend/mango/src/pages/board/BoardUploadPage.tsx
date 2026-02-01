import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Button from "../../components/buttons/Button";
import type { MediaType } from "../../type/media/mediaType";
import useCategories from "../../hooks/useCategories";
import { postMedia } from "../../service/media/fetchMedia";
import { getBoardDetail } from "../../service/core/boards/getBoardDetail";
import updateBoard, {
  type UpdateBoardReq,
} from "../../service/core/boards/updateBoard";
import postBoard from "../../service/core/boards/fetchBoardRegister";
import useMediaStatus from "../../hooks/useMediaStatus";

type UploadItem = {
  mediaId?: number;
  file?: File;
  preview: {
    url: string;
    FileType: MediaType;
  };
};

type BoardType = "BUY" | "BYE";

const BoardUploadPage = () => {
  const navigate = useNavigate();

  //#region 상태 관리
  const [isDisabled, setIsDisabled] = useState(true);

  // 미디어 상태
  const [items, setItems] = useState<UploadItem[]>([]);
  const [mediaIds, setMediaIds] = useState<number[]>([]);
  const [uploading, setUploading] = useState(false);

  // 게시글 상태
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selected, setSelected] = useState(0);
  const [type, setType] = useState<BoardType | "">("");
  //#endregion

  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode"); // "edit"
  const editBoardId = searchParams.get("boardId"); // "7" 같은 문자열
  const isEdit = mode === "edit" && !!editBoardId;

  const MAX_COUNT = 5;

  const handleAddFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const currentCount = items.length;
    const availableCount = MAX_COUNT - currentCount;

    const selectedFiles = Array.from(e.target.files).slice(0, availableCount);

    const newItems: UploadItem[] = selectedFiles
      .filter(
        (file) =>
          file.type.startsWith("image/") || file.type.startsWith("video/"),
      )
      .map((file) => ({
        file,
        preview: {
          url: URL.createObjectURL(file),
          FileType: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
        },
      }));

    // 추가 전 길이 기억
    const baseIndex = items.length;

    setItems((prev) => [...prev, ...newItems]);

    try {
      setUploading(true);

      const uploadedMediaIds = await postMedia(selectedFiles); // number[]

      // baseIndex부터 newItems 길이만큼 mediaId 매칭
      setItems((prev) => {
        const next = [...prev];
        for (let i = 0; i < newItems.length; i++) {
          const idx = baseIndex + i;
          if (next[idx])
            next[idx] = { ...next[idx], mediaId: uploadedMediaIds[i] };
        }
        return next;
      });

      // mediaIds도 동기화
      setMediaIds((prev) => [...prev, ...uploadedMediaIds]);
    } catch (err) {
      console.error("미디어 업로드 실패", err);

      // 실패한 preview 롤백
      setItems((prev) => {
        newItems.forEach((it) => URL.revokeObjectURL(it.preview.url));
        return prev.slice(0, prev.length - newItems.length);
      });
    } finally {
      setUploading(false);
    }

    e.target.value = "";
  };

  const handleDeleteItem = (index: number) => {
    setItems((prev) => {
      URL.revokeObjectURL(prev[index].preview.url);
      return prev.filter((_, i) => i !== index);
    });

    setMediaIds((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!type) return;

    const payload: UpdateBoardReq = {
      title,
      content,
      type: type as BoardType,
      categoryId: selected,
    };

    // [임시 조치] 백엔드 500 에러(Duplicate Key) 방지를 위해 수정 시에는 미디어 ID 전송 제외
    // 추후 백엔드 fix 되면 주석 해제하여 활성화 필요
    // if (mediaIds.length > 0) payload.mediaIds = mediaIds;

    if (isEdit) {
      await updateBoard(editBoardId!, payload);
      navigate(type === "BUY" ? "/board/buy" : "/board/bye", { replace: true });
      return;
    }

    await postBoard(title, content, selected, type, mediaIds);

    navigate(type === "BUY" ? "/board/buy" : "/board/bye", { replace: true });
  };

  const { categories, isLoading } = useCategories();
  const { isAllCompleted, isAnyFailed } = useMediaStatus(mediaIds);
  useEffect(() => {
    if (!isEdit) return;

    const run = async () => {
      const res = await getBoardDetail(editBoardId!);
      const d = res.data;

      setTitle(d.title ?? "");
      setContent(d.content ?? "");
      setSelected(d.category?.id ?? 0);
      setType(d.type);

      const mediaContents = d.media?.contents ?? [];

      const mappedItems: UploadItem[] = mediaContents
        .map((m: any) => {
          let url = m.thumbnailUrl ?? m.mediaUrl;
          // URL 프로토콜 보정 (http로 시작하지 않으면 https:// 붙임)
          if (url && !url.startsWith("http")) {
            url = `https://${url}`;
          }

          if (!m.mediaId || !url) return null;

          const fileType: MediaType = m.type === "VIDEO" ? "VIDEO" : "IMAGE";

          return {
            mediaId: m.mediaId,
            preview: { url, FileType: fileType },
          } as UploadItem;
        })
        .filter(Boolean);

      setItems(mappedItems);

      setMediaIds(mappedItems.map((it) => it.mediaId!).filter(Boolean));
    };

    run();
  }, [isEdit, editBoardId]);

  useEffect(() => {
    const hasRequiredFields =
      !!title && !!content && selected !== 0 && !!type && !isAnyFailed;

    const mediaOk = items.length === 0 ? true : isAllCompleted;

    setIsDisabled(!(hasRequiredFields && mediaOk) || uploading);
  }, [
    items.length,
    title,
    content,
    selected,
    type,
    isAllCompleted,
    isAnyFailed,
    uploading,
  ]);

  if (isLoading) return <div>로딩 중. . .</div>;

  return (
    <>
      <main className="px-6 flex flex-col items-center lg:py-4">
        <form
          id="post-board"
          onSubmit={handleSubmit}
          className="w-full lg:max-w-150"
        >
          <section className="flex flex-col gap-4 py-3 font-bold border border-transparent border-b-grayscale-border">
            <h1 className="text-xl text-left">게시글 정보</h1>

            {/** 이미지 업로드 영역 */}
            <div className="flex gap-3 overflow-x-auto">
              {/* 업로드 버튼 */}
              {items.length < MAX_COUNT && (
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
                      {items.length}/{MAX_COUNT}
                    </p>
                  </div>
                </label>
              )}

              {/* 미리보기 리스트 */}
              {items.map((item, index) => (
                <div
                  key={item.mediaId ?? item.preview.url}
                  className="relative size-20 rounded-sm border border-grayscale-border overflow-hidden shrink-0"
                >
                  {item.preview.FileType === "IMAGE" ? (
                    <img
                      src={item.preview.url}
                      alt="preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="relative w-full h-full">
                      <video
                        src={item.preview.url}
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                      />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <img
                          src="/icons/auction/upload/videoUploadIcon.svg"
                          alt="video icon"
                          className="size-6"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteItem(index)}
                    className="absolute top-1 right-1 size-5 flex items-center justify-center rounded-full bg-black/60 text-white text-xs"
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
                onChange={handleAddFiles}
              />
            </div>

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

            <div className="flex flex-col gap-2">
              <label htmlFor="category" className="text-left">
                카테고리
              </label>
              <select
                id="category"
                value={selected}
                onChange={(e) => setSelected(Number(e.target.value))}
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal"
                required
              >
                <option value={0} disabled>
                  카테고리를 선택하세요
                </option>
                {categories?.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="type" className="text-left">
                글 타입
              </label>
              <select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value as BoardType)}
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal"
                required
              >
                <option value="" disabled>
                  타입을 선택하세요
                </option>
                <option value="BUY">BUY</option>
                <option value="BYE">BYE</option>
              </select>

              <p className="text-right font-normal text-sm text-grayscale-default">
                BUY: 삽니다 / BYE: 바이바이(판매/처분)
              </p>
            </div>
          </section>

          <Button
            formId="post-board"
            className="hidden my-4 lg:block"
            disabled={isDisabled}
          >
            게시글 등록하기
          </Button>
        </form>
      </main>

      <div className="sticky inset-x-0 bottom-0 p-4 bg-white border border-transparent border-t-grayscale-border lg:hidden">
        <Button formId="post-board" disabled={isDisabled}>
          게시글 등록하기
        </Button>
      </div>
    </>
  );
};

export default BoardUploadPage;
