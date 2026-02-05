package com.mango.core.shorts.service.impl;

import com.mango.core.board.repository.BoardRepository;
import com.mango.core.board.repository.RecentBoardRepository;
import com.mango.core.board.service.RedisRecentBoardService;
import com.mango.core.common.dto.ListResponseDto;
import com.mango.core.shorts.client.AuctionClient;
import com.mango.core.shorts.client.RecommendClient;
import com.mango.core.shorts.dto.request.ItemRecommendRequestDto;
import com.mango.core.shorts.dto.request.PersonalItemRequestDto;
import com.mango.core.shorts.dto.request.ViewedListRequestDto;
import com.mango.core.shorts.dto.response.AuctionActivityResponseDto;
import com.mango.core.shorts.dto.response.AuctionShortsResponseDto;
import com.mango.core.shorts.dto.response.BoardActivityResponseDto;
import com.mango.core.shorts.dto.response.BoardShortsResponseDto;
import com.mango.core.shorts.dto.response.RecommendItemResponseDto;
import com.mango.core.shorts.dto.response.ShortsResponseDto;
import com.mango.core.shorts.service.RecommendService;
import com.mango.core.shorts.service.ShortsRedisService;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
@Slf4j
public class RecommendServiceImpl implements RecommendService {

    private final BoardRepository boardRepository;
    private final RecommendClient recommendClient;
    private final AuctionClient auctionClient;
    private final ShortsRedisService shortsRedisService;
    private final Executor recommendTaskExecutor;
    private final RedisRecentBoardService redisRecentBoardService;
    private final RecentBoardRepository recentBoardRepository;

    @Async("recommendTaskExecutor")
    @Override
    public void sendToVectorDbAsync(ItemRecommendRequestDto itemRecommendRequestDto) {
        try {
            log.info("[비동기] AI 서버 데이터 전송 시작 (ID: {})", itemRecommendRequestDto.id());
            recommendClient.sendToVectorDb(itemRecommendRequestDto);
            log.info("[비동기] AI 서버 전송 완료");
        } catch (Exception e) {
            log.error("[비동기] AI 서버 전송 중 오류 발생 : {}", e.getMessage());
        }
    }

    @Async("recommendTaskExecutor")
    @Override
    public void deleteFromVectorDbAsync(String itemType, Long itemId) {
        try {
            recommendClient.deleteFromVectorDb(itemType, itemId);
            log.info("✅ [비동기] AI 서버 데이터 삭제 요청 완료 (Path: {}/{})", itemType, itemId);
        } catch (Exception e) {
            log.error("🚨 [비동기] AI 서버 삭제 요청 중 오류 발생: {}", e.getMessage());
        }
    }

    @Override
    public ListResponseDto<ShortsResponseDto<?>> getShorts(Long userId) {

        if (userId == null) {
            // 비회원: 랜덤 추천 (각 서버에서 10개씩)
            List<RecommendItemResponseDto> randomItems = new ArrayList<>();

            // 1. Board 랜덤 10개
            List<Long> randomBoardIds = boardRepository.findRandomIds(10);
            randomItems.addAll(randomBoardIds.stream()
                .map(id -> new RecommendItemResponseDto("BOARD", id))
                .toList());

            // 2. Auction 랜덤 10개 (실패 시 빈 리스트)
            try {
                List<Long> randomAuctionIds = auctionClient.getRandomIds(10);
                randomItems.addAll(randomAuctionIds.stream()
                    .map(id -> new RecommendItemResponseDto("AUCTION", id))
                    .toList());
            } catch (Exception e) {
                log.error("Auction 서버 랜덤 조회 실패: {}", e.getMessage());
            }

            // 섞기
            Collections.shuffle(randomItems);

            // 상세 조회
            List<ShortsResponseDto<?>> contents = fetchShortsDetails(randomItems, null);
            return ListResponseDto.from(contents);
        }

        // 1. AI 서버로부터 추천 데이터 수집 (매 요청마다 Fresh Data)
        List<RecommendItemResponseDto> allRankings = syncRankingsFromAi(userId);

        // 상세 정보 조립 (Board DB + Auction Feign)
        List<ShortsResponseDto<?>> contents = fetchShortsDetails(allRankings, userId);

        return ListResponseDto.from(contents);
    }

    //데이터 수집
    private List<RecommendItemResponseDto> syncRankingsFromAi(Long userId) {
        // [Task A & B] 병렬 수집 (Core DB + Auction Feign)
        CompletableFuture<BoardActivityResponseDto> coreTask = CompletableFuture.supplyAsync(
            () -> getBoardActivity(userId), recommendTaskExecutor);
        // [Task B] Auction 서버 활동 (최근 본 경매, 찜한 경매 등)
        CompletableFuture<AuctionActivityResponseDto> auctionTask = CompletableFuture.supplyAsync(
                () -> auctionClient.getAuctionActivity(userId), recommendTaskExecutor)
            .exceptionally(ex -> {
                log.error("Auction 서버 호출 실패: {}", ex.getMessage());
                return new AuctionActivityResponseDto(List.of(), List.of(), List.of());
            });

        // [Task C] Redis 쇼츠 시청 기록 (이미 본 영상 제외용)
        CompletableFuture<ViewedListRequestDto> shortsTask = CompletableFuture.supplyAsync(
            () -> shortsRedisService.getViewedShortsIdList(userId), recommendTaskExecutor);

        // [Step 3] AI 호출 및 결과 반환
        return CompletableFuture.allOf(coreTask, auctionTask, shortsTask)
            .thenApplyAsync(v -> {
                // 각각의 결과를 가져옴 (이미 완료된 상태이므로 join은 즉시 실행됨)
                BoardActivityResponseDto coreData = coreTask.join();
                AuctionActivityResponseDto auctionData = auctionTask.join();
                ViewedListRequestDto viewedShorts = shortsTask.join();

                // AI 요청 객체 생성 (쇼츠 기록 포함!)
                PersonalItemRequestDto aiRequest = createAiRequest(coreData, auctionData,
                    viewedShorts);

                // Python 서버 호출하여 추천 리스트 받기
                List<RecommendItemResponseDto> items = recommendClient.getRecommendList(aiRequest)
                    .recommendItemList();

                log.info("AI가 준 ID 리스트 ({}개)", items.size()); // AI 응답 확인
                return items;
            }, recommendTaskExecutor).join();
    }

    // 가져온 id 와 타입 기준으로 short dto 만들기
    private List<ShortsResponseDto<?>> fetchShortsDetails(List<RecommendItemResponseDto> subList,
        Long userId) {
        List<Long> boardIdList = subList.stream()
            .filter(i -> "BOARD".equals(i.type()))
            .map(RecommendItemResponseDto::id)
            .toList();
        List<Long> auctionIdList = subList.stream()
            .filter(i -> "AUCTION".equals(i.type()))
            .map(RecommendItemResponseDto::id)
            .toList();

        // [CHECK] DB 조회 태스크에도 예외 처리를 추가하여 전체 시스템 마비를 방지합니다.
        CompletableFuture<Map<Long, BoardShortsResponseDto>> bFuture = CompletableFuture.supplyAsync(
                () -> boardRepository.findAllShortsBulk(boardIdList, userId), recommendTaskExecutor)
            .exceptionally(ex -> {
                log.error("Board 벌크 조회 실패: {}", ex.getMessage());
                return Collections.emptyMap();
            });

        CompletableFuture<Map<Long, AuctionShortsResponseDto>> aFuture = CompletableFuture.supplyAsync(
            () -> {
                List<AuctionShortsResponseDto> list = auctionClient.getAuctionShortsBulk(
                    auctionIdList, userId);
                return list.stream()
                    .collect(Collectors.toMap(AuctionShortsResponseDto::id, dto -> dto));
            }, recommendTaskExecutor).exceptionally(ex -> {
            log.error("Auction 서버 벌크 조회 실패: {}", ex.getMessage());
            return Collections.emptyMap();
        });

        // 병렬 작업 완료 대기 및 맵 확보
        Map<Long, BoardShortsResponseDto> boardMap = bFuture.join();
        Map<Long, AuctionShortsResponseDto> auctionMap = aFuture.join();

        return subList.stream()
            .map(item -> {
                if ("BOARD".equals(item.type())) {
                    BoardShortsResponseDto data = boardMap.get(item.id());
                    return data != null ? (ShortsResponseDto<?>) ShortsResponseDto.of("BOARD", data)
                        : null;
                } else {
                    AuctionShortsResponseDto data = auctionMap.get(item.id());
                    return data != null ? (ShortsResponseDto<?>) ShortsResponseDto.of("AUCTION",
                        data) : null;
                }
            })
            .filter(Objects::nonNull) // 삭제된 데이터는 결과에서 제외
            .toList();
    }

    //Board 활동 데이터 수집
    private BoardActivityResponseDto getBoardActivity(Long userId) {
        log.info("[Task A] Core 게시판 활동 수집 시작");

        // 1. 최근 본 게시글 ID 20개 추출 (Redis -> DB)
        List<Long> recentBoardIdList = new ArrayList<>(
            redisRecentBoardService.getRecentBoardIds(userId));

        if (recentBoardIdList.size() < 20) {
            int limit = 20 - recentBoardIdList.size();
            List<Long> dbBoardIds = recentBoardRepository.findRecentBoardId(userId,
                recentBoardIdList, limit);
            recentBoardIdList.addAll(dbBoardIds);
        }

        // 내가 작성한 게시글 ID
        List<Long> authoredIds = boardRepository.findIdByUserId(userId);

        return new BoardActivityResponseDto(recentBoardIdList, authoredIds);
    }

    private PersonalItemRequestDto createAiRequest(
        BoardActivityResponseDto coreData,
        AuctionActivityResponseDto auctionData,
        ViewedListRequestDto viewedShorts
    ) {
        // 게시글 제외 목록
        // 내가 작성한 글 + 이미 쇼츠로 시청한 글
        List<Long> excludeBoardIds = combine(
            coreData.authoredIdList(),
            viewedShorts.boardIdList()
        );

        // 경매 제외 목록
        // 내가 등록한 경매 + 이미 쇼츠로 시청한 경매
        List<Long> excludeAuctionIds = combine(
            auctionData.authoredIdList(),
            viewedShorts.auctionIdList()
        );

        // 3. 최종 DTO 조립 및 반환
        return new PersonalItemRequestDto(
            coreData.recentBoardIdList(), // 최근 본 게시글
            auctionData.recentIdList(),      // 최근 본 경매
            auctionData.likeIdList(),        // 찜한 경매
            excludeBoardIds,              // 게시글 제외 리스트
            excludeAuctionIds,            // 경매 제외 리스트
            20                           // 추천받을 개수
        );
    }

    private List<Long> combine(List<Long>... lists) {
        Set<Long> resultSet = new HashSet<>();
        for (List<Long> list : lists) {
            if (list != null) {
                resultSet.addAll(list);
            }
        }
        return new ArrayList<>(resultSet);
    }
}
