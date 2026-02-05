import { useEffect, useState, useRef } from "react";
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
import SystemModal from "../../components/modal/SystemModal";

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
  // 미디어 상태
  const [items, setItems] = useState<UploadItem[]>([]);
  const [mediaIds, setMediaIds] = useState<number[]>([]);
  const [uploading, setUploading] = useState(false);

  // 게시글 상태
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selected, setSelected] = useState(0);
  const [type, setType] = useState<BoardType | "">("");

  // 버튼 비활성화 상태
  const [isDisabled, setIsDisabled] = useState(true);

  // 에러 상태
  const [titleError, setTitleError] = useState("");
  const [contentError, setContentError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [typeError] = useState("");

  // 모달 상태
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({ title: "", content: "", path: "" });

  // Refs for checking focus (optional now since button is disabled)
  const titleRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);
  const typeRef = useRef<HTMLSelectElement>(null);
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

    const fileList = Array.from(e.target.files);

    // 1. Extension & Type Validation
    const validFiles: File[] = [];

    for (const file of fileList) {
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");

      if (!isImage && !isVideo) {
        alert(`지원하지 않는 파일 형식입니다: ${file.name}\n(이미지: jpg, jpeg, png / 동영상: mp4, mov, avi, webm)`);
        continue;
      }

      // 2. Detail Type Validation (MIME)
      const allowedImageTypes = ["image/jpeg", "image/png", "image/jpg"];
      const allowedVideoTypes = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/x-matroska", "video/webm"];

      if (isImage && !allowedImageTypes.includes(file.type)) {
        alert(`지원하지 않는 이미지 형식입니다: ${file.name} (JPG, PNG만 가능)`);
        continue;
      }
      if (isVideo && !allowedVideoTypes.includes(file.type)) {
        alert(`지원하지 않는 영상 형식입니다: ${file.name} (MP4, MOV, AVI, WEBM 가능)`);
        continue;
      }

      // 3. Size Validation
      const maxSize = isVideo ? 200 * 1024 * 1024 : 10 * 1024 * 1024; // 200MB, 10MB
      if (file.size > maxSize) {
        alert(`파일 용량이 초과되었습니다: ${file.name}\n(${isVideo ? "동영상 200MB" : "이미지 10MB"} 제한)`);
        continue;
      }

      // 4. Magic Number Check for Images
      if (isImage) {
        const isValidSignature = await new Promise<boolean>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = (evt) => {
            if (!evt.target?.result) return resolve(false);
            const arr = new Uint8Array(evt.target.result as ArrayBuffer).subarray(0, 4);
            const header = Array.from(arr).map(byte => byte.toString(16).padStart(2, "0")).join("");
            // FF D8 FF (JPEG), 89 50 4E 47 (PNG)
            if (header.startsWith("ffd8") || header === "89504e47") {
              resolve(true);
            } else {
              resolve(false);
            }
          };
          reader.onerror = () => resolve(false);
          reader.readAsArrayBuffer(file.slice(0, 4));
        });

        if (!isValidSignature) {
          alert(`올바르지 않은 이미지 파일입니다: ${file.name}`);
          continue;
        }
      }

      validFiles.push(file);
    }

    if (validFiles.length === 0) {
      e.target.value = "";
      return;
    }

    const targetFiles = validFiles.slice(0, availableCount);

    if (targetFiles.length < validFiles.length) {
      alert(`최대 ${MAX_COUNT}개까지만 업로드 가능합니다.\n(${targetFiles.length}개만 선택됨)`);
    }

    const newItems: UploadItem[] = targetFiles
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

      const uploadedMediaIds = await postMedia(targetFiles); // number[]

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
    } catch (err: any) {
      console.error("미디어 업로드 실패", err);

      const status = err.response?.status;
      const code = err.response?.data?.code;

      if (status === 400) { // INVALID_PARAMETER or UNSUPPORTED_FILE_TYPE or MEDIA_SIZE_EXCEEDED (Service Policy)
        if (code === "MEDIA_SIZE_EXCEEDED") {
          alert("서비스 허용 용량을 초과한 파일이 있습니다.");
        } else if (code === "UNSUPPORTED_FILE_TYPE") {
          alert("지원하지 않는 파일 파일이 포함되어 있습니다.");
        } else {
          alert("잘못된 요청입니다 (파일 없음 등).");
        }
      } else if (status === 413) { // FILE_SIZE_EXCEEDED (System Limit 1GB)
        alert("전체 업로드 용량이 시스템 제한(1GB)을 초과했습니다.");
      } else if (status === 401) { // UNAUTHORIZED
        alert("로그인이 필요합니다.");
        navigate("/auth/signin");
      } else if (status === 500) { // MEDIA_UPLOAD_FAILED
        alert("서버 오류로 파일 저장에 실패했습니다.");
      } else {
        alert("파일 업로드 중 알 수 없는 오류가 발생했습니다.");
      }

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

  // Modal close handler
  const handleModalClose = () => {
    setModalOpen(false);
    if (modalConfig.path) {
      if (modalConfig.path === "BACK") {
        navigate(-1);
      } else {
        navigate(modalConfig.path, { replace: true });
      }
    }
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
    // Title validation (used for visual error if needed, but strict disabled handles it)
    if (title.length > 30) {
      setTitleError("제목은 30자 이내여야 합니다.");
    } else {
      setTitleError("");
    }

    // Content validation
    if (content.length > 800) {
      setContentError("내용은 800자 이내여야 합니다.");
    } else {
      setContentError("");
    }
  }, [title, content]);

  // Disable button logic restored
  useEffect(() => {
    // Basic check for disable button state
    const hasRequiredFields =
      !!title.trim() && !!content.trim() && selected !== 0 && !!type;

    // Additional Media check: Must have at least one item, and upload must be complete/safe
    const mediaOk = items.length > 0 && isAllCompleted && !isAnyFailed;

    // Explicit error check
    const hasErrors = !!titleError || !!contentError;

    setIsDisabled(!(hasRequiredFields && mediaOk) || hasErrors || uploading);
  }, [
    items.length,
    title,
    content,
    selected,
    type,
    isAllCompleted,
    isAnyFailed,
    uploading,
    titleError,
    contentError
  ]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (uploading || isDisabled) return; // Prevent if disabled

    // 0. Media Check (Safety net)
    if (items.length === 0) {
      alert("최소 1개 이상의 이미지나 동영상을 업로드해야 합니다.");
      return;
    }

    // Proceed with API Call
    try {
      setUploading(true);

      const payload: UpdateBoardReq = {
        title,
        content,
        type: type as BoardType,
        categoryId: selected,
      };

      if (mediaIds.length > 0) payload.mediaIds = mediaIds;

      if (isEdit) {
        await updateBoard(editBoardId!, payload);
        navigate(type === "BUY" ? "/board/buy" : "/board/bye", { replace: true });
        return;
      }

      await postBoard(title, content, selected, type as BoardType, mediaIds);

      navigate(type === "BUY" ? "/board/buy" : "/board/bye", { replace: true });
    } catch (err: any) {
      console.error("게시글 등록/수정 실패", err);
      // API Error Handling
      const status = err.response?.status;
      const code = err.response?.data?.code;

      if (status === 400) {
        if (code === "MISSING_PARAMETER") {
          alert("필수 항목이 누락되었습니다. 확인해주세요.");
        } else if (code === "INVALID_PARAMETER") {
          alert("입력 값이 유효하지 않습니다. (길이 초과 등)");
        } else {
          alert("입력 값을 확인해주세요.");
        }
      } else if (status === 401) {
        setModalConfig({
          title: "인증 필요",
          content: "로그인이 필요한 서비스입니다.\n로그인 페이지로 이동합니다.",
          path: "/auth/signin"
        });
        setModalOpen(true);
      } else if (status === 403) {
        setModalConfig({
          title: "권한 없음",
          content: "수정 권한이 없습니다.",
          path: "BACK"
        });
        setModalOpen(true);
      } else if (status === 404) {
        if (code === "CATEGORY_NOT_FOUND") {
          setCategoryError("존재하지 않는 카테고리입니다.");
          categoryRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          setModalConfig({
            title: "오류 발생",
            content: "존재하지 않는 게시글이거나 삭제된 게시글입니다.",
            path: type === "BUY" ? "/board/buy" : "/board/bye"
          });
          setModalOpen(true);
        }
      } else if (status === 500) {
        setModalConfig({
          title: "서버 오류",
          content: "서버 내부 오류가 발생했습니다.\n잠시 후 다시 시도해주세요.",
          path: type === "BUY" ? "/board/buy" : "/board/bye"
        });
        setModalOpen(true);
      } else {
        alert("오류가 발생했습니다. 다시 시도해주세요.");
      }
    } finally {
      setUploading(false);
    }
  };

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
            <div className="flex items-end justify-between">
              <h1 className="text-xl text-left">게시글 정보</h1>
              {items.length === 0 && (
                <div className="flex items-center gap-1">
                  <span className="text-xs font-medium text-red-500">
                    * 사진 또는 영상을 1개 이상 등록해주세요.
                  </span>
                </div>
              )}
            </div>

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
                      {/\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(
                        item.preview.url
                      ) ? (
                        <img
                          src={item.preview.url}
                          alt="video thumbnail"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <video
                          src={item.preview.url}
                          className="w-full h-full object-cover"
                          muted
                          playsInline
                        />
                      )}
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
                accept="image/jpeg,image/png,video/mp4,video/quicktime,video/x-msvideo,video/x-matroska,video/webm"
                onChange={handleAddFiles}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="title" className="text-left w-full flex justify-between">
                <span>제목</span>
                <span className={`text-xs font-normal ${title.length >= 30 ? "text-red-500" : "text-grayscale-default"}`}>
                  ({title.length}/30)
                </span>
              </label>
              <input
                id="title"
                ref={titleRef}
                type="text"
                value={title}
                placeholder="제목을 입력해주세요."
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => setTitle(e.currentTarget.value.slice(0, 30))}
              />
              {titleError && <p className="text-red-500 text-xs text-left px-1">{titleError}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="content" className="text-left w-full flex justify-between">
                <span>내용</span>
                <span className={`text-xs font-normal ${content.length >= 800 ? "text-red-500" : "text-grayscale-default"}`}>
                  ({content.length}/800)
                </span>
              </label>
              <textarea
                id="content"
                ref={contentRef}
                value={content}
                placeholder="내용을 입력해주세요."
                className="p-3 min-h-[140px] max-h-[288px] overflow-y-auto resize-none border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => {
                  setContent(e.currentTarget.value.slice(0, 800));
                  // Auto-resize
                  if (contentRef.current) {
                    contentRef.current.style.height = "auto";
                    contentRef.current.style.height = `${contentRef.current.scrollHeight}px`;
                  }
                }}
              />
              {contentError && <p className="text-red-500 text-xs text-left px-1">{contentError}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="category" className="text-left">
                카테고리
              </label>
              <select
                id="category"
                ref={categoryRef}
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
              {categoryError && <p className="text-red-500 text-xs text-left px-1">{categoryError}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="type" className="text-left">
                글 타입
              </label>
              <select
                id="type"
                ref={typeRef}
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
              {typeError && <p className="text-red-500 text-xs text-right px-1">{typeError}</p>}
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

      <div className="fixed inset-x-0 bottom-0 p-4 bg-white border border-transparent border-t-grayscale-border z-100 lg:hidden">
        <Button formId="post-board" disabled={isDisabled}>
          게시글 등록하기
        </Button>
      </div>

      <SystemModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        title={modalConfig.title}
        content={modalConfig.content}
      />
    </>
  );
};

export default BoardUploadPage;
