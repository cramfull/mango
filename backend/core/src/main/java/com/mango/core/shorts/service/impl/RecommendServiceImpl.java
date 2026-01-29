package com.mango.core.shorts.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mango.core.board.repository.BoardRepository;
import com.mango.core.board.repository.RecentBoardRepository;
import com.mango.core.board.service.RedisRecentBoardService;
import com.mango.core.common.dto.CursorInfo;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.dto.CursorRequestDto;
import com.mango.core.common.dto.SortInfo;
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
import com.mango.core.shorts.dto.response.RecommendListResponseDto;
import com.mango.core.shorts.dto.response.ShortsResponseDto;
import com.mango.core.shorts.service.RecommendService;
import com.mango.core.shorts.service.ShortsRedisService;
import java.time.Duration;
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
import org.springframework.data.redis.core.RedisTemplate;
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
    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;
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
    public CursorPageResponseDto<ShortsResponseDto<?>> getShorts(Long userId,
        CursorRequestDto cursorRequestDto) {

        String cacheKey = "user:" + userId + ":shorts:rank";

        // 1. 레디스에서 장부 확인
        List<RecommendItemResponseDto> allRankings = getCachedRankings(cacheKey);

        // 2. 시작 인덱스 미리 계산 (createCursorInfo에서 활용하기 위함)
        Long cursorId = cursorRequestDto.cursorId();
        int startIndex = (cursorId == null) ? 0 : cursorId.intValue() + 1;

        // 3. 페이지네이션 실행
        List<RecommendItemResponseDto> subList = paginate(allRankings, cursorRequestDto);

        // 4. 장부 고갈 시 재호출 로직
        if (subList.isEmpty()) {
            log.info("추천 데이터 소진으로 인한 재갱신 프로세스 시작");
            allRankings = syncRankingsFromAi(userId, cacheKey);
            startIndex = 0;
            subList = paginate(allRankings, new CursorRequestDto(null, cursorRequestDto.size()));
        }

        // 5. 상세 정보 조립 (Board DB + Auction Feign)
        List<ShortsResponseDto<?>> contents = fetchShortsDetails(subList, userId);

        // 6. 최적화된 커서 정보 생성 (startIndex 전달)
        CursorInfo cursorInfo = createCursorInfo(startIndex, allRankings, subList);
        SortInfo sortInfo = new SortInfo("RECOMMEND", "DESC");

        return CursorPageResponseDto.of(cursorInfo, sortInfo, contents);
    }

    //데이터 수집
    private List<RecommendItemResponseDto> syncRankingsFromAi(Long userId, String cacheKey) {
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

                // 레디스에 랭킹 결과 캐싱 (15분간 유지)
                cacheRankings(cacheKey, items);

                return items;
            }, recommendTaskExecutor).join();
    }

    /**
     * AI로부터 받은 추천 랭킹 리스트를 JSON으로 변환하여 Redis에 캐싱합니다.
     */
    private void cacheRankings(String cacheKey, List<RecommendItemResponseDto> items) {
        try {
            // 1. 객체 리스트를 JSON 문자열로 변환 (직렬화)
            String jsonRankings = objectMapper.writeValueAsString(items);

            // 2. Redis에 저장 (Value Operations 사용)
            // Duration.ofMinutes(15)를 설정하여 15분 뒤 자동 삭제 (메모리 관리)
            redisTemplate.opsForValue().set(
                cacheKey,
                jsonRankings,
                Duration.ofMinutes(15)
            );

            log.info("추천 결과 캐싱 성공 (Key: {}, Count: {})", cacheKey, items.size());

        } catch (JsonProcessingException e) {
            log.error("추천 결과 직렬화 중 에러 발생: {}", e.getMessage());
        } catch (Exception e) {
            log.error("Redis 저장 중 에러 발생: {}", e.getMessage());
        }
    }

    // 가져온 id 와 타입 기준으로 short dto 만들기
    // 2. 조립 로직 개선 (데이터 부재 대응 및 효율화)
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

    // Redis에서 캐싱된 데이터 꺼내기
    // 1. Redis 조회 로직 개선 (NPE 방지)
    private List<RecommendItemResponseDto> getCachedRankings(String cacheKey) {
        String json = redisTemplate.opsForValue().get(cacheKey);
        if (json == null || json.isBlank()) { // null 체크 추가
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json,
                new TypeReference<List<RecommendItemResponseDto>>() {
                });
        } catch (JsonProcessingException e) {
            log.error("캐시 역직렬화 실패: {}", e.getMessage());
            return Collections.emptyList();
        }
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
            100                           // 추천받을 개수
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

    /**
     * 전체 랭킹 리스트에서 커서 위치를 찾아 페이지 크기만큼 자릅니다.
     */
    private List<RecommendItemResponseDto> paginate(
        List<RecommendItemResponseDto> allRankings,
        CursorRequestDto request
    ) {
        int size = request.size();
        Long cursorId = request.cursorId(); // 여기서는 '마지막으로 본 리스트의 인덱스'를 의미함

        if (allRankings == null || allRankings.isEmpty()) {
            return Collections.emptyList();
        }

        // 1. 시작 인덱스 결정
        // cursorId가 null이면 0부터, 있으면 cursorId + 1부터 시작
        int startIndex = (cursorId == null) ? 0 : cursorId.intValue() + 1;

        // 2. 범위를 벗어나면 빈 리스트 반환 (새로고침 트리거용)
        if (startIndex >= allRankings.size()) {
            return Collections.emptyList();
        }

        // 3. 종료 인덱스 결정
        int endIndex = Math.min(startIndex + size, allRankings.size());

        // 4. 자르기
        return new ArrayList<>(allRankings.subList(startIndex, endIndex));
    }

    // 3. 커서 정보 생성 효율화
    private CursorInfo createCursorInfo(int startIndex, List<RecommendItemResponseDto> allRankings,
        List<RecommendItemResponseDto> subList) {
        if (subList.isEmpty()) {
            return new CursorInfo(false, null, null);
        }

        // indexOf 대신 계산된 인덱스 활용
        int lastIndex = startIndex + subList.size() - 1;
        boolean hasNext = lastIndex < allRankings.size() - 1;

        return new CursorInfo(hasNext, (long) lastIndex, null);
    }
}
