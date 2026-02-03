import { useEffect, useState } from "react";
import Button from "../../components/buttons/Button";
import type { MediaType } from "../../type/media/mediaType";
import useCategories from "../../hooks/useCategories";
import { postMedia } from "../../service/media/fetchMedia";
import postAuction from "../../service/auction/auctions/fetchAuctionRegister";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/auth/useAuthStore";

interface PreviewProps {
  url: string;
  FileType: MediaType;
}

type UploadItem = {
  file: File;
  preview: PreviewProps;
};

const AuctionUploadPage = () => {
  const navigate = useNavigate();
  const { accessToken } = useAuthStore();

  useEffect(() => {
    if (!accessToken) {
      alert("로그인이 필요한 서비스입니다.");
      navigate("/auth/signin", { replace: true });
    }
  }, [accessToken, navigate]);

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

  //#endregion

  const MAX_COUNT = 5;
  const handleAddFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const currentCount = items.length;
    const availableCount = MAX_COUNT - currentCount;

    // 새로 선택한 파일 중 5개만
    const selectedFiles = Array.from(e.target.files).slice(0, availableCount);

    // 1. UploadItem 생성 (preview)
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

    // 2. UI에 반영
    setItems((prev) => [...prev, ...newItems]);

    // 3. 파일 업로드
    try {
      setUploading(true);

      const response = await postMedia(selectedFiles);
      const uploadedMediaIds = response;

      setMediaIds((prev) => [...prev, ...uploadedMediaIds]);
    } catch (err) {
      console.error("미디어 업로드 실패", err);

      // 실패 시 preview 롤백
      setItems((prev) => {
        newItems.forEach((item) => URL.revokeObjectURL(item.preview.url));
        return prev.slice(0, prev.length - newItems.length);
      });
    } finally {
      setUploading(false);
    }

    // 같은 파일 다시 선택 가능하게 초기화
    e.target.value = "";
  };

  const handleDeleteItem = (index: number) => {
    setItems((prev) => {
      URL.revokeObjectURL(prev[index].preview.url);
      return prev.filter((_, i) => i !== index);
    });

    // mediaIds 배열에서도 같은 인덱스 삭제
    setMediaIds((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePostItem = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (uploading) return;

    try {
      const response = await postAuction(
        selected,
        title,
        description,
        startPrice,
        minPrice,
        startDate,
        freshness,
        mediaIds,
      );
      console.log(response);
      navigate("/auction", { replace: true });
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (
      !!items.length &&
      !!title &&
      !!description &&
      !!selected &&
      !!startDate &&
      !!startPrice &&
      !!minPrice
    )
      return setIsDisabled(false);
    else return setIsDisabled(true);
  });

  const { categories, isLoading } = useCategories();

  if (isLoading) return <div>로딩 중. . .</div>;
  return (
    <>
      <main className="px-6 flex flex-col items-center lg:py-4">
        <form
          id="post-auction"
          onSubmit={handlePostItem}
          className="w-full lg:max-w-150"
        >
          <section className="flex flex-col gap-4 py-3 font-bold border border-transparent border-b-grayscale-border">
            <h1 className="text-xl text-left">상품정보</h1>

            {/** 이미지 업로드 영역 */}
            <div className="flex gap-3 overflow-x-auto">
              {/* 업로드 버튼 */}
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

                      {/* 비디오 아이콘 오버레이 */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <img
                          src="/icons/auction/upload/videoUploadIcon.svg"
                          alt="video icon"
                          className="size-6"
                        />
                      </div>
                    </div>
                  )}

                  {/* 삭제 버튼 */}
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
              <label htmlFor="description" className="text-left">
                설명
              </label>
              <textarea
                id="description"
                value={description}
                placeholder="설명을 입력해주세요."
                className="p-3 h-35 resize-none border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => setDescription(e.currentTarget.value)}
              ></textarea>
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
                defaultValue={freshness}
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
              <div className="text-right font-normal text-sm">
                물건의 사용감에 따라 신선도를 정해주세요.
              </div>
            </div>
          </section>
          <section className="flex flex-col gap-4 py-3 font-bold">
            <h1 className="text-xl text-left">경매정보</h1>

            <div className="flex flex-col gap-2">
              <label htmlFor="startDate" className="text-left">
                경매 일정
              </label>
              <input
                id="startDate"
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.currentTarget.value)}
                placeholder="날짜 및 시간 선택"
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal accent-primary-accent"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="startPrice" className="text-left">
                시작가
              </label>
              <div className="relative flex p-3 border border-grayscale-light rounded-lg outline-none font-normal">
                <input
                  id="startPrice"
                  type="number"
                  className="flex-1 outline-none mr-5"
                  value={startPrice !== 0 ? startPrice : ""}
                  onChange={(e) => {
                    setStartPrice(Number(e.currentTarget.value));
                  }}
                />
                <span className="absolute right-4">원</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="minPrice" className="text-left">
                종료가
              </label>
              <div className="relative flex p-3 border border-grayscale-light rounded-lg outline-none font-normal">
                <input
                  id="minPrice"
                  type="number"
                  className="flex-1 outline-none mr-5"
                  value={minPrice !== 0 ? minPrice : ""}
                  onChange={(e) => {
                    setMinPrice(Number(e.currentTarget.value));
                  }}
                />
                <span className="absolute right-4">원</span>
              </div>
            </div>
          </section>
          <Button
            formId="post-auction"
            className="hidden my-4 lg:block"
            disabled={isDisabled}
          >
            상품 등록하기
          </Button>
        </form>
      </main>
      <div className="sticky inset-x-0 bottom-0 p-4 bg-white border border-transparent border-t-grayscale-border lg:hidden">
        <Button formId="post-auction" disabled={isDisabled}>
          상품 등록하기
        </Button>
      </div>
    </>
  );
};

export default AuctionUploadPage;
