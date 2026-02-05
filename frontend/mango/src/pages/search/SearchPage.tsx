import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getSearchResult } from "../../service/core/search/fetchSearch";
import type { SearchAuctionItem, SearchBoardItem, SearchTab } from "../../type/search/searchType";
import Header from "../../components/header/Header";
import BottomNav from "../../components/nav/BottomNav";
import SearchListItem from "../../components/search/SearchListItem";
import { useQuery } from "@tanstack/react-query";

const SearchPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const keyword = searchParams.get("keyword") || "";
    // URL의 tab 파라미터가 있으면 사용, 없으면 기본값 logic
    const urlTab = searchParams.get("tab");
    
    // 내부 상태 관리
    // UI 탭: "auction" | "buy" | "bye"
    const [activeUiTab, setActiveUiTab] = useState<"auction" | "buy" | "bye">("auction");
    // 경매 탭일 때 "지난 경매 보기" 토글
    const [showPastAuctions, setShowPastAuctions] = useState(false);

    const navigate = useNavigate();

    // 초기 로드 시 urlTab에 따라 UI 상태 동기화
    useEffect(() => {
        if (urlTab === "board-buy") setActiveUiTab("buy");
        else if (urlTab === "board-bye") setActiveUiTab("bye");
        else if (urlTab === "auction-off") {
            setActiveUiTab("auction");
            setShowPastAuctions(true);
        }
        else {
            setActiveUiTab("auction");
             // auction-on이거나 없으면 기본
            if (urlTab === "auction-on") setShowPastAuctions(false);
        }
    }, [urlTab]);

    // 실제 API에 보낼 tab 값 계산
    // 실제 API에 보낼 tab 값 계산 (URL 파라미터 우선 사용 - Validation 테스트 용이성 등 위해 Raw 값 허용)
    const apiTab = (searchParams.get("tab") as SearchTab) || (showPastAuctions ? "auction-off" : "auction-on");

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["search", keyword, apiTab],
        queryFn: () => getSearchResult<SearchAuctionItem | SearchBoardItem>({
            keyword,
            tab: apiTab,
            size: 100 // 일단 넉넉히
        }),
        enabled: !!keyword, // 키워드가 있을 때만 검색
        retry: false, // 400 에러는 재시도하지 않음
    });

    useEffect(() => {
        if (isError && error) {
            const err = error as any;
            if (err.response?.data?.code === "INVALID_PARAMETER") {
                alert(err.response.data.message);
                navigate("/");
            }
        }
    }, [isError, error, navigate]);

    const handleTabChange = (tab: "auction" | "buy" | "bye") => {
        setActiveUiTab(tab);
        // 탭 변경 시 URL도 업데이트 해주는 것이 UX상 좋음 (선택사항이나 권장)
        // 경매는 토글 상태에 따라 달라지므로, 기본은 on으로
        let nextApiTab = "";
        if (tab === "buy") nextApiTab = "board-buy";
        else if (tab === "bye") nextApiTab = "board-bye";
        else nextApiTab = showPastAuctions ? "auction-off" : "auction-on";

        setSearchParams({ keyword, tab: nextApiTab });
    };

    const handleTogglePast = () => {
        const nextShowPast = !showPastAuctions;
        setShowPastAuctions(nextShowPast);
        // URL 업데이트
        if (activeUiTab === "auction") {
            setSearchParams({ keyword, tab: nextShowPast ? "auction-off" : "auction-on" });
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-background-default pb-20">
            {/* 헤더에서 title prop을 주거나, 검색바가 유지되도록 Header 수정 필요. 
                현재 Header는 경로에 따라 내부적으로 UI를 그리므로, 
                여기서는 기본 Header를 렌더링하고 Header 내부에서 /search 경로일 때의 처리를 기대하거나,
                이미 Header가 전역 레이아웃에 포함되어 있다면 여기서 또 부르면 중복일 수 있음.
                Router 구조 상 MainLayout 안에 있지 않고 별도 Page로 등록할 예정이면 Header 포함해야 함.
                UserRequest에 따르면 Global Header가 있으므로, 
                router.tsx에서 /search를 최상위가 아니라 Layout 안에 넣거나, 
                여기서 Header를 렌더링해야 함. 
                AuctionLayout 등을 재사용하지 않고 독립적인 페이지로 구성하는 것이 안전.
            */}
            <Header /> 
            
            <main className="flex-1 max-w-5xl mx-auto w-full px-4 pt-4">
                {/* 탭 메뉴 */}
                <div className="flex mb-4 border-b border-grayscale-light">
                    <button 
                        className={`pb-2 pt-3 px-4 flex-1 text-center font-medium transition-all ${
                            activeUiTab === "auction" 
                            ? "text-black bg-primary-main" 
                            : "text-grayscale-warm hover:text-grayscale-dark"
                        }`}
                        onClick={() => handleTabChange("auction")}
                    >
                        경매
                    </button>
                    <button 
                         className={`pb-2 pt-3 px-4 flex-1 text-center font-medium transition-all ${
                            activeUiTab === "buy" 
                            ? "text-black bg-primary-main" 
                            : "text-grayscale-warm hover:text-grayscale-dark"
                        }`}
                         onClick={() => handleTabChange("buy")}
                    >
                        살까말까
                    </button>
                    <button 
                         className={`pb-2 pt-3 px-4 flex-1 text-center font-medium transition-all ${
                            activeUiTab === "bye" 
                            ? "text-black bg-primary-main" 
                            : "text-grayscale-warm hover:text-grayscale-dark"
                        }`}
                         onClick={() => handleTabChange("bye")}
                    >
                        버릴까말까
                    </button>
                </div>

                {/* 필터 (경매 탭일 때만) */}
                {activeUiTab === "auction" && (
                    <div className="flex justify-end mb-4">
                        <label className="flex items-center cursor-pointer gap-2 select-none">
                            <span className="text-sm text-grayscale-dark">지난 경매 보기</span>
                            <div className="relative">
                                <input 
                                    type="checkbox" 
                                    className="sr-only" 
                                    checked={showPastAuctions}
                                    onChange={handleTogglePast}
                                />
                                <div className={`block w-10 h-6 rounded-full transition ${showPastAuctions ? 'bg-primary-main' : 'bg-grayscale-light'}`}></div>
                                <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition transform ${showPastAuctions ? 'translate-x-4' : ''}`}></div>
                            </div>
                        </label>
                    </div>
                )}

                {/* 결과 목록 */}
                <div className="space-y-2 md:space-y-0 md:grid md:grid-cols-3 lg:grid-cols-5 md:gap-6">
                    {isLoading && <div className="col-span-full text-center py-10 text-grayscale-warm">검색 중...</div>}
                    
                    {!isLoading && (!data?.contents || data.contents.length === 0) && (
                        <div className="col-span-full text-center py-20 text-grayscale-warm">
                            검색 결과가 없습니다.
                        </div>
                    )}

                    {!isLoading && data?.contents && data.contents.map((item) => (
                        <div key={item.id} className="w-full">
                            <SearchListItem 
                                item={item} 
                                type={activeUiTab} 
                            />
                        </div>
                    ))}
                </div>
            </main>

            <BottomNav />
        </div>
    );
};

export default SearchPage;
