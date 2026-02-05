import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import Button from "../../components/buttons/Button";
import type { MediaType } from "../../type/media/mediaType";
import useCategories from "../../hooks/useCategories";
import { postMedia, getMediaDetail } from "../../service/media/fetchMedia";
import {
  getAuctionDetail,
  patchAuction,
} from "../../service/auction/auctions/fetchAuctionById";

interface PreviewProps {
  url: string;
  FileType: MediaType;
}

type UploadItem = {
  file?: File;
  preview: PreviewProps;
  id?: number;
};

const AuctionEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  //#region 상태 관리
  const [isDisabled, setIsDisabled] = useState(true);

  // 상품 상태
  const [items, setItems] = useState<UploadItem[]>([]);
  const [mediaIds, setMediaIds] = useState<number[]>([]);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState(0);
  const [freshness, setFreshness] = useState(50);

  // 경매 상태
  const [startDate, setStartDate] = useState("");
  const [startPrice, setStartPrice] = useState<number>(0);
  const [minPrice, setMinPrice] = useState<number>(0);

  // 에러 메시지 상태
  const [titleError, setTitleError] = useState("");
  const [descError, setDescError] = useState("");
  const [dateError, setDateError] = useState("");
  const [startPriceError, setStartPriceError] = useState("");
  const [minPriceError, setMinPriceError] = useState("");

  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const stateDetail = location.state?.detail;

  // Refs
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  //#endregion

  useEffect(() => {
    const initFromData = (data: any) => {
      setTitle(data.title);
      setDescription(data.description);
      setSelected(data.category?.id || data.categoryId || 0);
      setFreshness(data.freshness);
      if (data.startAt) {
        setStartDate(data.startAt.slice(0, 16));
      }
      setStartPrice(data.startPrice);
      setMinPrice(data.minPrice);
    };

    if (stateDetail) {
      initFromData(stateDetail);
    }

    const fetchDetail = async () => {
      if (!id) return;
      try {
        const data = await getAuctionDetail(id);
        initFromData(data);

        // 기존 미디어 처리
        const mediaIdList = data.media.map((m) => m.mediaId);
        const mediaDetails = await Promise.all(
          mediaIdList.map((mid) => getMediaDetail(mid)),
        );

        const existingItems: UploadItem[] = mediaDetails.map((m) => ({
          preview: {
            url: m.type === "VIDEO" ? m.thumbnailPath : m.path,
            FileType: m.type,
          },
          id: m.id,
        }));
        setItems(existingItems);
        setMediaIds(mediaIdList);
      } catch (err) {
        console.error("경매 정보 로드 실패", err);
        alert("정보를 불러오는데 실패했습니다.");
        navigate("/auction", { replace: true });
      } finally {
        setLoading(false);
        // Auto-resize description after data load
        setTimeout(() => {
          if (descriptionRef.current) {
            descriptionRef.current.style.height = "auto";
            descriptionRef.current.style.height = `${descriptionRef.current.scrollHeight}px`;
          }
        }, 0);
      }
    };

    fetchDetail();
  }, [id, navigate]);

  const MAX_COUNT = 5;
  const handleAddFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const currentCount = items.length;
    const availableCount = MAX_COUNT - currentCount;

    const selectedFiles = Array.from(e.target.files).slice(0, availableCount);

    const validFiles = selectedFiles.filter(
      (file) => file.type === "image/jpeg" || file.type === "video/mp4",
    );

    const newItems: UploadItem[] = validFiles.map((file) => ({
      file,
      preview: {
        url: URL.createObjectURL(file),
        FileType: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
      },
    }));

    setItems((prev) => [...prev, ...newItems]);

    try {
      setUploading(true);
      const response = await postMedia(validFiles);
      setMediaIds((prev) => [...prev, ...response]);
    } catch (err) {
      console.error("미디어 업로드 실패", err);
      setItems((prev) => {
        newItems.forEach((item) => URL.revokeObjectURL(item.preview.url));
        return prev.slice(0, prev.length - newItems.length);
      });
    } finally {
      setUploading(false);
    }

    e.target.value = "";
  };

  const handleDeleteItem = (index: number) => {
    setItems((prev) => {
      const itemToDelete = prev[index];
      if (itemToDelete.preview.url.startsWith("blob:")) {
        URL.revokeObjectURL(itemToDelete.preview.url);
      }
      return prev.filter((_, i) => i !== index);
    });

    // index가 mediaIds와 일치한다고 가정하거나, UploadItem에 id를 저장해서 필터링
    // 여기서는 items와 mediaIds 배열의 순서가 불일치할 수 있으므로 주의 필요
    // 사실 items의 순서대로 mediaIds가 쌓이므로 index로 지워도 되지만,
    // 초기 로딩된 items와 이후 추가된 items가 섞여있으므로 id 기반 처리가 안전함
    setMediaIds((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateItem = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (uploading) return;

    if (!id) return;

    try {
      await patchAuction(
        id,
        selected,
        title,
        description,
        startPrice,
        minPrice,
        startDate,
        freshness,
        mediaIds,
      );
      alert("수정이 완료되었습니다.");
      navigate(`/auction/detail/${id}`);
    } catch (err) {
      console.error("수정 실패", err);
      alert("수정에 실패했습니다.");
    }
  };

  useEffect(() => {
    let isValid = true;

    // Title validation
    if (title.length > 30) {
      setTitleError("제목은 30자 이내로 입력해주세요.");
      isValid = false;
    } else if (title.length > 0 && !title.trim()) {
      setTitleError("공백만 입력할 수 없습니다.");
      isValid = false;
    } else {
      setTitleError("");
    }

    // Description validation
    if (description.length > 800) {
      setDescError("내용은 800자 이내로 입력해주세요.");
      isValid = false;
    } else if (description.length > 0 && !description.trim()) {
      setDescError("공백만 입력할 수 없습니다.");
      isValid = false;
    } else {
      setDescError("");
    }

    // Date validation
    if (startDate) {
      const selectedDate = new Date(startDate);
      const minValidDate = new Date();
      minValidDate.setMinutes(minValidDate.getMinutes() + 10);
      if (selectedDate < minValidDate) {
        setDateError("경매 시작은 현재로부터 최소 10분 이후여야 합니다.");
        isValid = false;
      } else {
        setDateError("");
      }
    }

    // Price validation
    const minDiff = startPrice * 0.1;

    if (startPrice > 0) {
      if (startPrice < 1000) {
        setStartPriceError("시작가는 최소 1,000원 이상이어야 합니다.");
        isValid = false;
      } else if (startPrice > 10000000) {
        setStartPriceError("시작가는 최대 1,000만원 이하이어야 합니다.");
        isValid = false;
      } else {
        setStartPriceError("");
      }
    }

    if (startPrice > 0 && minPrice >= 0) {
      if (startPrice <= minPrice) {
        setMinPriceError("시작가는 종료가보다 커야 합니다.");
        isValid = false;
      } else if (startPrice - minPrice < minDiff) {
        setMinPriceError("종료가는 시작가의 90% 이하여야 합니다.");
        isValid = false;
      } else if (minPrice > 9000000) {
        setMinPriceError("종료가는 최대 900만원 이하이어야 합니다.");
        isValid = false;
      } else {
        setMinPriceError("");
      }
    }

    const isFormFilled = 
      items.length > 0 &&
      items[0].preview.FileType === "IMAGE" &&
      !!title.trim() &&
      !!description.trim() &&
      !!selected &&
      !!startDate &&
      startPrice > 0;
    
    setIsDisabled(!isFormFilled || !isValid || uploading);
  }, [items, title, description, selected, startDate, startPrice, minPrice, uploading]);

  const { categories, isLoading: isCategoryLoading } = useCategories();

  // Helper for datetime-local min attribute
  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 10);
    return now.toISOString().slice(0, 16);
  };

  const handlePriceKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-", "."].includes(e.key)) {
      e.preventDefault();
    }
  };

  const handlePriceChange = (value: string, setter: (n: number) => void, max: number) => {
    const cleanValue = value.replace(/\D/g, "");
    const num = Number(cleanValue) || 0;
    setter(num > max ? max : num);
  };

  const handlePriceBlur = (value: number, setter: (n: number) => void) => {
    // Truncate ones place on blur
    const rounded = Math.floor(value / 10) * 10;
    setter(rounded);
  };
  // const { isAllCompleted } = useMediaStatus(mediaIds);

  if (loading || isCategoryLoading) return <div>로딩 중. . .</div>;

  return (
    <>
      <main className="px-6 flex flex-col items-center lg:py-4">
        <form
          id="edit-auction"
          onSubmit={handleUpdateItem}
          className="w-full lg:max-w-150"
        >
          <section className="flex flex-col gap-4 py-3 font-bold border border-transparent border-b-grayscale-border">
            <h1 className="text-xl text-left">상품정보 수정</h1>

            {/** 이미지 업로드 영역 */}
            <div className="flex gap-3 overflow-x-auto">
              {items.length < 5 && (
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
                      {items.length}/5
                    </p>
                  </div>
                </label>
              )}

              {/* 미리보기 리스트 */}
              {items.map((item, index) => (
                <div
                  key={item.preview.url}
                  className="relative size-20 rounded-sm border border-grayscale-border overflow-hidden shrink-0"
                >
                  {item.preview.FileType === "IMAGE" ? (
                    <img
                      src={
                        item.preview.url.startsWith("blob:")
                          ? item.preview.url
                          : `https://${item.preview.url}`
                      }
                      alt="preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="relative w-full h-full">
                      {item.preview.url.startsWith("blob:") ? (
                        <video
                          src={item.preview.url}
                          className="w-full h-full object-cover"
                          muted
                          playsInline
                        />
                      ) : (
                        <img
                          src={`https://${item.preview.url}`}
                          alt="preview"
                          className="w-full h-full object-cover"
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
                accept="image/jpeg,video/mp4"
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
                type="text"
                value={title}
                placeholder="제목을 입력해주세요."
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => setTitle(e.currentTarget.value.slice(0, 30))}
              />
              {titleError && <p className="text-red-500 text-xs text-left px-1">{titleError}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="description" className="text-left w-full flex justify-between">
                <span>설명</span>
                <span className={`text-xs font-normal ${description.length >= 800 ? "text-red-500" : "text-grayscale-default"}`}>
                     ({description.length}/800)
                </span>
              </label>
              <textarea
                id="description"
                ref={descriptionRef}
                value={description}
                placeholder="설명을 입력해주세요."
                className="p-3 min-h-[140px] max-h-[288px] overflow-y-auto resize-none border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => {
                    setDescription(e.currentTarget.value.slice(0, 800));
                    if (descriptionRef.current) {
                        descriptionRef.current.style.height = "auto";
                        descriptionRef.current.style.height = `${descriptionRef.current.scrollHeight}px`;
                    }
                }}
              ></textarea>
              {descError && <p className="text-red-500 text-xs text-left px-1">{descError}</p>}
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
            <div className="flex flex-col gap-2 py-4">
              <div className="flex justify-between pb-2">
                <label htmlFor="freshness">신선도</label>
                <span className="text-primary-accent">{freshness}%</span>
              </div>
              <div className="flex font-normal text-sm">
                <div className="flex-1/3 text-left">조금 시들해요</div>
                <div className="flex-1/3 text-center">딱 적당해요</div>
                <div className="flex-1/3 text-right">신선 그 자체!</div>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={freshness}
                style={{ "--p": `${freshness}%` } as React.CSSProperties}
                onInput={(e) => {
                  const target = e.currentTarget;
                  const percent =
                    ((+target.value - +target.min) /
                      (+target.max - +target.min)) *
                    100;
                  target.style.setProperty("--p", `${percent}%`);
                }}
                onChange={(e) => setFreshness(Number(e.currentTarget.value))}
                className="
                h-2 rounded-full appearance-none
                bg-[linear-gradient(to_right,#FFE283_0%,#FFE283_var(--p),#ececec_var(--p),#ececec_100%)]
                accent-primary-accent
              "
              />
            </div>
          </section>
          <section className="flex flex-col gap-4 py-3 font-bold">
            <h1 className="text-xl text-left">경매정보 수정</h1>

            <div className="flex flex-col gap-2">
              <label htmlFor="startDate" className="text-left">
                경매 일정
              </label>
              <input
                id="startDate"
                type="datetime-local"
                value={startDate}
                min={getMinDateTime()}
                onChange={(e) => setStartDate(e.currentTarget.value)}
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal accent-primary-accent"
              />
              {dateError && <p className="text-red-500 text-xs text-left px-1">{dateError}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="startPrice" className="text-left">
                시작가
              </label>
              <div className="relative flex p-3 border border-grayscale-light rounded-lg outline-none font-normal">
                <input
                  id="startPrice"
                  type="number"
                  inputMode="numeric"
                  className="flex-1 outline-none mr-5"
                  value={startPrice !== 0 ? startPrice : ""}
                  onKeyDown={handlePriceKeyDown}
                  onChange={(e) => handlePriceChange(e.currentTarget.value, setStartPrice, 10000000)}
                  onBlur={() => handlePriceBlur(startPrice, setStartPrice)}
                />
                <span className="absolute right-4">원</span>
              </div>
              {startPriceError && <p className="text-red-500 text-xs text-left px-1">{startPriceError}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="minPrice" className="text-left">
                종료가
              </label>
              <div className="relative flex p-3 border border-grayscale-light rounded-lg outline-none font-normal">
                <input
                  id="minPrice"
                  type="number"
                  inputMode="numeric"
                  className="flex-1 outline-none mr-5"
                  value={minPrice !== 0 ? minPrice : ""}
                  onKeyDown={handlePriceKeyDown}
                  onChange={(e) => handlePriceChange(e.currentTarget.value, setMinPrice, 9000000)}
                  onBlur={() => handlePriceBlur(minPrice, setMinPrice)}
                />
                <span className="absolute right-4">원</span>
              </div>
              {minPriceError && <p className="text-red-500 text-xs text-left px-1">{minPriceError}</p>}
            </div>
          </section>
          <Button
            formId="edit-auction"
            className="hidden my-4 lg:block"
            disabled={isDisabled}
          >
            수정 완료하기
          </Button>
        </form>
      </main>
      <div className="fixed inset-x-0 bottom-0 p-3 z-100 bg-white border border-transparent border-t-grayscale-border lg:hidden">
        <Button formId="edit-auction" disabled={isDisabled}>
          수정 완료하기
        </Button>
      </div>
    </>
  );
};

export default AuctionEditPage;
