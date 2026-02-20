package com.mango.auction.auction.service.impl;

import com.mango.auction.auction.constant.AuctionLikeSortType;
import com.mango.auction.auction.constant.AuctionReminderSortType;
import com.mango.auction.auction.constant.AuctionSortType;
import com.mango.auction.auction.dto.query.AuctionReminderTarget;
import com.mango.auction.auction.dto.query.AuctionStatusUpdateDto;
import com.mango.auction.auction.dto.request.AuctionBidRequestDto;
import com.mango.auction.auction.dto.request.AuctionCreateRequestDto;
import com.mango.auction.auction.dto.request.AuctionLikeRequestDto;
import com.mango.auction.auction.dto.request.AuctionReminderRequestDto;
import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.request.AuctionUpdateRequestDto;
import com.mango.auction.auction.dto.request.ItemRecommendRequestDto;
import com.mango.auction.auction.dto.response.AuctionBidResponseDto;
import com.mango.auction.auction.dto.response.AuctionCreateResponseDto;
import com.mango.auction.auction.dto.response.AuctionDetailResponseDto;
import com.mango.auction.auction.dto.response.AuctionLikeResponseDto;
import com.mango.auction.auction.dto.response.AuctionReminderResponseDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.auction.dto.response.AuctionUpdateResponseDto;
import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.entity.AuctionLike;
import com.mango.auction.auction.entity.AuctionReminder;
import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.auction.entity.ReminderStatus;
import com.mango.auction.auction.entity.ReminderType;
import com.mango.auction.auction.repository.AuctionLikeRepository;
import com.mango.auction.auction.repository.AuctionReminderRepository;
import com.mango.auction.auction.repository.AuctionRepository;
import com.mango.auction.auction.repository.RecentAuctionRepository;
import com.mango.auction.auction.service.AuctionBidService;
import com.mango.auction.auction.service.AuctionRedisService;
import com.mango.auction.auction.service.AuctionService;
import com.mango.auction.category.entity.Category;
import com.mango.auction.category.repository.CategoryRepository;
import com.mango.auction.chat.dto.response.ChatResponseDto;
import com.mango.auction.chat.entity.ChatRoom;
import com.mango.auction.chat.repository.ChatRoomRepository;
import com.mango.auction.chat.service.RedisPublisherService;
import com.mango.auction.common.dto.CursorInfo;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import com.mango.auction.common.dto.ListResponseDto;
import com.mango.auction.common.dto.SortInfo;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import com.mango.auction.media.client.MediaServiceClient;
import com.mango.auction.media.constant.MediaStatus;
import com.mango.auction.media.dto.response.BoardMediaResponseDto;
import com.mango.auction.media.dto.response.MediaResponseDto;
import com.mango.auction.media.entity.Media;
import com.mango.auction.media.repository.MediaRepository;
import com.mango.auction.media.repository.ProductMediaRepository;
import com.mango.auction.notification.service.NotificationService;
import com.mango.auction.shorts.service.RecommendService;
import com.mango.auction.user.entity.User;
import com.mango.auction.user.repository.UserRepository;
import jakarta.persistence.EntityManager;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class AuctionServiceImpl implements AuctionService {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final AuctionRepository auctionRepository;
    private final AuctionRedisService auctionRedisService;
    private final AuctionLikeRepository auctionLikeRepository;
    private final AuctionReminderRepository auctionReminderRepository;
    private final RecentAuctionRepository recentAuctionRepository;

    private final ProductMediaRepository productMediaRepository;
    private final MediaRepository mediaRepository;

    private final NotificationService notificationService;
    private final MediaServiceClient mediaServiceClient;
    private final ChatRoomRepository chatRoomRepository;
    private final RecommendService recommendService;
    private final RedisPublisherService redisPublisherService;
    private final EntityManager entityManager;
    private final AuctionBidService auctionBidService;

    private static final long ALLOWED_TIME_RANGE = 2;

    @Override
    public AuctionCreateResponseDto createAuction(Long userId,
        AuctionCreateRequestDto auctionCreateRequestDto) {

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
        Category category = categoryRepository.findById(auctionCreateRequestDto.categoryId())
            .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));

        List<Long> mediaIds = auctionCreateRequestDto.mediaIds();
        if (mediaIds != null && !mediaIds.isEmpty()) {
            // 1. 미디어 서버에서 정보 조회 (존재 확인 포함)
            List<MediaResponseDto> mediaInfoList =
                mediaServiceClient.getMediaList(mediaIds).getData();

            if (mediaInfoList == null || mediaInfoList.size() != mediaIds.size()) {
                throw new CustomException(ErrorCode.MEDIA_NOT_FOUND);
            }

            for (MediaResponseDto mediaInfo : mediaInfoList) {
                // 2. 소유권 검사
                if (!mediaInfo.userId().equals(userId)) {
                    throw new CustomException(ErrorCode.MEDIA_ACCESS_DENIED);
                }

                // 3. 상태 확인 (PROCESSING 또는 COMPLETED 허용)
                if (mediaInfo.status() == MediaStatus.FAILED ||
                    mediaInfo.status() == MediaStatus.PENDING) {
                    throw new CustomException(ErrorCode.MEDIA_NOT_PROCESSABLE);
                }

                // 4. 중복 연결 방지
                if (productMediaRepository.existsByMediaId(mediaInfo.id())) {
                    throw new CustomException(ErrorCode.MEDIA_ALREADY_LINKED);
                }
            }
        }

        Auction auction = Auction.create(
            user, category,
            auctionCreateRequestDto.title(),
            auctionCreateRequestDto.description(),
            auctionCreateRequestDto.startPrice(),
            auctionCreateRequestDto.minPrice(),
            auctionCreateRequestDto.freshness(),
            auctionCreateRequestDto.startAt()
        );

        ChatRoom chatRoom = ChatRoom.builder()
            .auction(auction)
            .build();

        auction.setChatRoom(chatRoom);

        auction = auctionRepository.save(auction);

        if (mediaIds != null && !mediaIds.isEmpty()) {
            List<Media> mediaList = mediaRepository.findAllById(mediaIds);

            // mediaIds 순서대로 정렬
            Map<Long, Media> mediaMap = mediaList.stream()
                .collect(Collectors.toMap(Media::getId, media -> media,
                    (existing, replacement) -> existing));
            List<Media> orderedMediaList = mediaIds.stream()
                .map(mediaMap::get)
                .filter(Objects::nonNull)
                .toList();

            auction.updateMedia(orderedMediaList);

            // 이미 완료/실패된 미디어 상태 동기화
            long actualCompletedCount = orderedMediaList.stream()
                .filter(m -> m.getStatus() == MediaStatus.COMPLETED)
                .count();

            long actualFailedCount = orderedMediaList.stream()
                .filter(m -> m.getStatus() == MediaStatus.FAILED)
                .count();

            if (actualCompletedCount > 0 || actualFailedCount > 0) {
                auction.reconcileMediaStatus((int) actualCompletedCount, (int) actualFailedCount);
            }
        } else {
            auction.updateMedia(null);
        }

        List<BoardMediaResponseDto> mediaResponse = productMediaRepository.findAllByAuctionId(
                auction.getId()).stream()
            .map(medium -> new BoardMediaResponseDto(
                medium.getMedia().getId(), medium.getMedia().getPath(),
                medium.getMedia().getThumbnailPath(),
                medium.getMedia().getType() != null ? medium.getMedia().getType().name() : null))
            .toList();

        recommendService.sendToVectorDbAsync(ItemRecommendRequestDto.fromAuction(auction));

        return new AuctionCreateResponseDto(auction.getId());
    }

    @Override
    @Transactional
    public AuctionDetailResponseDto getAuction(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findDetailById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        // redis 조회수 증가
        auctionRedisService.incrementViewCount(auctionId);
        Long viewCountDelta = auctionRedisService.getViewCountIncrement(auctionId);
        Long displayViewCount = auction.getViewCount() + viewCountDelta;

        // 최근 본 경매 추가
        auctionRedisService.addRecentAuctionView(userId, auctionId);

        AuctionDetailResponseDto auctionDetail = auctionRepository.findAuctionDetail(
            userId, auctionId).orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        if (auction.getMediaStatus() != MediaStatus.COMPLETED &&
            auction.getMediaStatus() != MediaStatus.FAILED) {

            long actualCompletedCount = auction.getProductMedia().stream()
                .filter(m -> m.getMedia().getStatus() == MediaStatus.COMPLETED)
                .count();

            long actualFailedCount = auction.getProductMedia().stream()
                .filter(m -> m.getMedia().getStatus() == MediaStatus.FAILED)
                .count();

            if (actualCompletedCount != auction.getCompletedMediaCount() || actualFailedCount > 0) {
                auction.reconcileMediaStatus((int) actualCompletedCount, (int) actualFailedCount);
                auctionRepository.save(auction);
            }
        }

        List<BoardMediaResponseDto> media = auction.getProductMedia().stream()
            .map(medium -> new BoardMediaResponseDto(
                medium.getMedia().getId(), medium.getMedia().getPath(),
                medium.getMedia().getThumbnailPath(),
                medium.getMedia().getType() != null ? medium.getMedia().getType().name() : null))
            .toList();

        AuctionSimpleResponseDto auctionSimpleResponseDtoWithRealViewCount = auctionDetail.auctionSimpleResponseDto()
            .withViewCount(displayViewCount);

        return AuctionDetailResponseDto.from(
            auctionSimpleResponseDtoWithRealViewCount,
            auctionDetail.description(),
            auctionDetail.freshness(),
            auctionDetail.seller(),
            media
        );
    }

    @Override
    public AuctionUpdateResponseDto updateAuction(Long userId, Long auctionId,
        AuctionUpdateRequestDto auctionUpdateRequestDto) {
        // 사진에 대한 처리 필요할듯
        // 사진 조회, 수정사항 존재 시 삭제 후 추가(업로드, 연관관계 추가)

        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        if (!validateOwner(auction, userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "경매 주인이 아닙니다.");
        }

        if (!auction.getAuctionStatus().equals(AuctionStatus.READY)) {
            throw new CustomException(ErrorCode.AUCTION_IN_PROGRESS);
        }

        Category category = auction.getCategory();
        if (auctionUpdateRequestDto.categoryId() != null && !Objects.equals(
            auction.getCategory().getId(), auctionUpdateRequestDto.categoryId())) {
            category = categoryRepository.findById(auctionUpdateRequestDto.categoryId())
                .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));
        }

        auction.update(category, auctionUpdateRequestDto.title(),
            auctionUpdateRequestDto.description(), auctionUpdateRequestDto.startPrice(),
            auctionUpdateRequestDto.minPrice(), auctionUpdateRequestDto.freshness(),
            auctionUpdateRequestDto.startAt());

        if (auctionUpdateRequestDto.mediaIds() != null) {
            List<Long> newMediaIds = auctionUpdateRequestDto.mediaIds();
            List<Long> oldMediaIds = productMediaRepository.findAllByAuctionId(auctionId).stream()
                .map(m -> m.getMedia().getId())
                .toList();

            // 신규 추가된 미디어 추출 (무결성 검사용)
            List<Long> addedMediaIds = newMediaIds.stream()
                .filter(id -> !oldMediaIds.contains(id))
                .toList();

            if (!addedMediaIds.isEmpty()) {
                // 무결성 검증 (존재, 소유권, 상태, 중복 방지)
                List<MediaResponseDto> mediaInfoList =
                    mediaServiceClient.getMediaList(addedMediaIds).getData();

                if (mediaInfoList == null || mediaInfoList.size() != addedMediaIds.size()) {
                    throw new CustomException(ErrorCode.MEDIA_NOT_FOUND);
                }

                for (MediaResponseDto mediaInfo : mediaInfoList) {
                    if (!mediaInfo.userId().equals(userId)) {
                        throw new CustomException(ErrorCode.MEDIA_ACCESS_DENIED);
                    }
                    if (mediaInfo.status() == MediaStatus.FAILED ||
                        mediaInfo.status() == MediaStatus.PENDING) {
                        throw new CustomException(ErrorCode.MEDIA_NOT_PROCESSABLE);
                    }
                    if (productMediaRepository.existsByMediaId(mediaInfo.id())) {
                        throw new CustomException(ErrorCode.MEDIA_ALREADY_LINKED);
                    }
                }
            }

            // 제거된 미디어 추출 (삭제 연동용)
            List<Long> removedMediaIds = oldMediaIds.stream()
                .filter(id -> !newMediaIds.contains(id))
                .toList();

            if (!removedMediaIds.isEmpty()) {
                try {
                    mediaServiceClient.deleteMediaList(removedMediaIds);
                } catch (Exception e) {
                    log.warn("경매 수정 중 미디어 삭제 요청 실패: auctionId={}, mediaIds={}", auctionId,
                        removedMediaIds, e);
                }
            }

            // 기존 매핑 삭제 및 신규 매핑 추가 (updateMedia 사용)
            // mediaIds 순서대로 정렬
            List<Media> mediaList = mediaRepository.findAllById(newMediaIds);

            Map<Long, Media> mediaMap = mediaList.stream()
                .collect(Collectors.toMap(Media::getId, media -> media,
                    (existing, replacement) -> existing));
            List<Media> orderedMediaList = newMediaIds.stream()
                .map(mediaMap::get)
                .filter(Objects::nonNull)
                .toList();

            auction.updateMedia(orderedMediaList);

            // 상태 동기화
            long actualCompletedCount = orderedMediaList.stream()
                .filter(m -> m.getStatus() == MediaStatus.COMPLETED)
                .count();
            long actualFailedCount = orderedMediaList.stream()
                .filter(m -> m.getStatus() == MediaStatus.FAILED)
                .count();
            auction.reconcileMediaStatus((int) actualCompletedCount, (int) actualFailedCount);
        }

        Long viewCountDelta = auctionRedisService.getViewCountIncrement(auctionId);
        Long displayViewCount = auction.getViewCount() + viewCountDelta;

        Boolean isLiked = auctionLikeRepository.existsByUserIdAndAuctionId(userId, auctionId);

        List<BoardMediaResponseDto> media = productMediaRepository.findAllByAuctionId(auctionId)
            .stream()
            .map(medium -> new BoardMediaResponseDto(
                medium.getMedia().getId(), medium.getMedia().getPath(),
                medium.getMedia().getThumbnailPath(),
                medium.getMedia().getType() != null ? medium.getMedia().getType().name() : null))
            .toList();

        recommendService.sendToVectorDbAsync(ItemRecommendRequestDto.fromAuction(auction));

        return new AuctionUpdateResponseDto(auctionId);
    }

    @Override
    public void deleteAuction(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        if (!validateOwner(auction, userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "경매 주인이 아닙니다.");
        }

        if (!auction.getAuctionStatus().equals(AuctionStatus.READY)) {
            throw new CustomException(ErrorCode.AUCTION_IN_PROGRESS);
        }

        // 미디어 삭제 연동 (Hook)
        List<Long> mediaIds = auction.getProductMedia().stream()
            .map(m -> m.getMedia().getId())
            .toList();
        if (!mediaIds.isEmpty()) {
            TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {
                        try {
                            mediaServiceClient.deleteMediaList(mediaIds);
                        } catch (Exception e) {
                            log.warn(
                                "경매 삭제 후 미디어 삭제 요청 실패 (After Commit): auctionId={}, mediaIds={}",
                                auctionId, mediaIds, e);
                        }
                    }
                });
        }

        auctionRepository.delete(auction);
        recommendService.deleteFromVectorDbAsync("AUCTION", auctionId);
    }

    @Override
    public void addAuctionLikes(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        boolean isLiked = auctionLikeRepository.existsByUserIdAndAuctionId(userId, auctionId);
        if (isLiked) {
            throw new CustomException(ErrorCode.ALREADY_AUCTION_LIKED);
        }

        auctionLikeRepository.save(
            AuctionLike.builder()
                .user(userRepository.getReferenceById(userId))
                .auction(auction)
                .build()
        );
    }

    @Override
    public void deleteAuctionLikes(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        AuctionLike auctionLike = auctionLikeRepository.findByUserIdAndAuctionId(userId,
                auction.getId())
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_LIKED_NOT_FOUND));

        auctionLikeRepository.delete(auctionLike);
    }

    @Override
    @Transactional
    public CursorPageResponseDto<AuctionSimpleResponseDto> getAuctionsWithCursor(Long userId,
        AuctionRequestDto auctionRequestDto) {
        List<AuctionSimpleResponseDto> auctions = new ArrayList<>(
            auctionRepository.findAllWithCursor(userId,
                auctionRequestDto));

        // Lazy Update Logic (List View)
        List<Long> checkIds = auctions.stream()
            .filter(dto -> dto.mediaStatus() != MediaStatus.COMPLETED &&
                dto.mediaStatus() != MediaStatus.FAILED)
            .map(AuctionSimpleResponseDto::id)
            .toList();

        if (!checkIds.isEmpty()) {
            List<Auction> auctionsToCheck = auctionRepository.findAllWithMedia(checkIds);
            Map<Long, Auction> auctionMap = auctionsToCheck.stream()
                .collect(Collectors.toMap(Auction::getId, Function.identity()));

            // Update DTOs in place
            for (int i = 0; i < auctions.size(); i++) {
                AuctionSimpleResponseDto dto = auctions.get(i);
                if (auctionMap.containsKey(dto.id())) {
                    Auction auction = auctionMap.get(dto.id());

                    // Reconcile Status
                    long actualCompletedCount = auction.getProductMedia().stream()
                        .filter(m -> m.getMedia().getStatus() == MediaStatus.COMPLETED)
                        .count();
                    long actualFailedCount = auction.getProductMedia().stream()
                        .filter(m -> m.getMedia().getStatus() == MediaStatus.FAILED)
                        .count();

                    boolean updated = false;
                    if (actualCompletedCount > 0 || actualFailedCount > 0) {
                        // Logic similar to getAuction (Detail)
                        if (actualCompletedCount != auction.getCompletedMediaCount()
                            || actualFailedCount > 0) {
                            auction.reconcileMediaStatus((int) actualCompletedCount,
                                (int) actualFailedCount);
                            auctionRepository.save(auction);
                            updated = true;
                        }
                    }

                    // Reflect changes to DTO if updated
                    if (updated) {
                        auctions.set(i, new AuctionSimpleResponseDto(
                            dto.id(), dto.title(), dto.thumbnailUrl(), dto.startPrice(),
                            dto.minPrice(),
                            dto.viewCount(), dto.openAt(), dto.startAt(), dto.endAt(),
                            dto.auctionStatus(),
                            dto.category(), dto.isOwner(), dto.isLiked(), dto.isReminder(),
                            dto.reminderCount(),
                            dto.likeCount(),
                            auction.getMediaStatus(), // New Status
                            auction.getTotalMediaCount(), // New Count
                            auction.getCompletedMediaCount(), // New Count
                            dto.bid()
                        ));
                    }
                }
            }
        }

        boolean hasNext = auctions.size() > auctionRequestDto.size();
        List<AuctionSimpleResponseDto> contents = hasNext ? auctions.subList(0, auctionRequestDto.size()) : auctions;

        if (contents.isEmpty()) {
            return new CursorPageResponseDto<>(
                new CursorInfo(false, null, null),
                new SortInfo(auctionRequestDto.by().name(), "SERVER_DEFAULT"),
                List.of()
            );
        }

        AuctionSimpleResponseDto lastItem = contents.get(contents.size() - 1);
        AuctionSortType sortType = auctionRequestDto.by();

        return new CursorPageResponseDto<>(
            new CursorInfo(
                hasNext,
                lastItem.id(), // cursorId
                sortType.getValueExtractor().apply(lastItem) // cursorValue
            ),
            new SortInfo(sortType.name(), "SERVER_DEFAULT"),
            contents
        );
    }

    @Override
    @Transactional(readOnly = true)
    public CursorPageResponseDto<AuctionLikeResponseDto> getAuctionLikesWithCursor(Long userId,
        AuctionLikeRequestDto auctionLikeRequestDto) {
        List<AuctionLikeResponseDto> contents = auctionRepository.findAllLikesWithCursor(
            userId, auctionLikeRequestDto);
        boolean hasNext = contents.size() > auctionLikeRequestDto.size();
        if (hasNext) {
            contents.remove(auctionLikeRequestDto.size().intValue());
        }

        if (contents.isEmpty()) {
            return new CursorPageResponseDto<>(
                new CursorInfo(false, null, null),
                new SortInfo(auctionLikeRequestDto.by().name(), "SERVER_DEFAULT"),
                List.of()
            );
        }

        AuctionLikeResponseDto lastItem = contents.get(contents.size() - 1);
        AuctionLikeSortType sortType = auctionLikeRequestDto.by();

        return new CursorPageResponseDto<>(
            new CursorInfo(
                hasNext,
                lastItem.auctionLikeId(),
                sortType.getValueExtractor().apply(lastItem)
            ),
            new SortInfo(sortType.name(), "SERVER_DEFAULT"),
            contents
        );
    }

    @Override
    @Transactional(readOnly = true)
    public ListResponseDto<AuctionSimpleResponseDto> getRecentAuctions(Long userId) {
        List<Long> recentAuctionIds = new ArrayList<>(
            auctionRedisService.getUsersRecentAuctionIds(userId));

        if (recentAuctionIds.size() < 20) {
            int limit = 20 - recentAuctionIds.size();

            List<Long> dbAuctionIds = recentAuctionRepository.findRecentAuctionId(userId,
                recentAuctionIds, limit);
            recentAuctionIds.addAll(dbAuctionIds);
        }

        if (recentAuctionIds.isEmpty()) {
            return new ListResponseDto<>(0, List.of());
        }

        List<AuctionSimpleResponseDto> auctionSimpleResponseDtoList = auctionRepository.findAuctionsWithAuctionIds(
            userId, recentAuctionIds);

        Map<Long, AuctionSimpleResponseDto> auctionSimpleResponseMap = auctionSimpleResponseDtoList.stream()
            .collect(Collectors.toMap(AuctionSimpleResponseDto::id, Function.identity()));

        List<AuctionSimpleResponseDto> sortedAuctionSimpleList = recentAuctionIds.stream()
            .map(auctionSimpleResponseMap::get)
            .filter(Objects::nonNull)
            .toList();

        return ListResponseDto.from(sortedAuctionSimpleList);
    }

    @Override
    @Transactional(readOnly = true)
    public CursorPageResponseDto<AuctionReminderResponseDto> getAuctionReminderWithCursor(
        Long userId, AuctionReminderRequestDto auctionReminderRequestDto) {
        List<AuctionReminderResponseDto> contents = auctionRepository.findAllReminderWithCursor(
            userId, auctionReminderRequestDto);

        boolean hasNext = contents.size() > auctionReminderRequestDto.size();
        if (hasNext) {
            contents.remove(auctionReminderRequestDto.size().intValue());
        }

        if (contents.isEmpty()) {
            return new CursorPageResponseDto<>(
                new CursorInfo(false, null, null),
                new SortInfo(auctionReminderRequestDto.by().name(), "SERVER_DEFAULT"),
                List.of()
            );
        }

        AuctionReminderResponseDto lastItem = contents.get(contents.size() - 1);
        AuctionReminderSortType sortType = auctionReminderRequestDto.by();

        return new CursorPageResponseDto<>(
            new CursorInfo(
                hasNext,
                lastItem.auctionReminderId(),
                sortType.getValueExtractor().apply(lastItem)
            ),
            new SortInfo(sortType.name(), "SERVER_DEFAULT"),
            contents
        );
    }

    @Override
    public void updateAuctionStatus(LocalDateTime now) {
        List<AuctionStatusUpdateDto> updatedTargets = auctionRepository.updateAndGetAuctionStatus(now);

        // TODO: updatedTargets 에서 데이터 뽑아서 사용하시면 됩니다!

        log.info("auction status 업데이트 숫자 : {}", updatedTargets.size());
        if (!updatedTargets.isEmpty()) {
            chatRoomRepository.updateChatRoomStatus();

            // 상태 변경 알림 전송 (채팅방)
            for (AuctionStatusUpdateDto target : updatedTargets) {
                try {
                    ChatResponseDto event = new ChatResponseDto(
                        null,
                        target.auctionId(),
                        null,
                        "SYSTEM",
                        "경매 상태가 변경되었습니다.",
                        LocalDateTime.now(),
                        false,
                        "SYSTEM_EVENT",
                        target.auctionStatus().name()
                    );
                    redisPublisherService.publish(target.auctionId(), event);
                } catch (Exception e) {
                    log.error("알림 발송 실패 : {}", e.getMessage());
                }
            }
        }

        entityManager.clear();

        updatedTargets.stream()
            .filter(auctionStatusUpdateDto -> auctionStatusUpdateDto.auctionStatus()
                == AuctionStatus.EXPIRED)
            .forEach(auctionStatusUpdateDto -> {
                notificationService.sendBidResult(
                    auctionStatusUpdateDto.userId(),
                    null,
                    auctionStatusUpdateDto.auctionId(),
                    auctionStatusUpdateDto.auctionTitle(),
                    auctionStatusUpdateDto.auctionStatus());
            });

        syncFinishedAuctionsToAi();
    }

    @Override
    public void addAuctionReminder(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        LocalDateTime now = LocalDateTime.now();
        if (auction.getOpenAt().isBefore(now)) {
            throw new CustomException(ErrorCode.AUCTION_IN_PROGRESS);
        }

        boolean isExisted = auctionReminderRepository.existsByUserIdAndAuctionId(userId, auctionId);
        if (isExisted) {
            throw new CustomException(ErrorCode.ALREADY_APPLIED_NOTIFICATION);
        }

//        // 발표를 위해 알람을 시작 시에만 발송
//        auctionReminderRepository.save(
//            AuctionReminder.builder()
//                .user(userRepository.getReferenceById(userId))
//                .auction(auction)
//                .notifyAt(auction.getOpenAt())
//                .reminderType(ReminderType.OPEN)
//                .build()
//        );

        auctionReminderRepository.save(
            AuctionReminder.builder()
                .user(userRepository.getReferenceById(userId))
                .auction(auction)
                .notifyAt(auction.getStartAt())
                .reminderType(ReminderType.PROGRESS)
                .build()
        );
    }

    @Override
    public void cancelAuctionReminder(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        boolean isExistsAuctionReminder = auctionReminderRepository.existsByUserIdAndAuctionId(
            userId, auctionId);

        if (!isExistsAuctionReminder) {
            throw new CustomException(ErrorCode.AUCTION_REMINDER_NOT_FOUND);
        }

        auctionReminderRepository.deleteAllByUserIdAndAuctionId(userId, auctionId);
    }

    @Override
    public CursorPageResponseDto<AuctionSimpleResponseDto> getUsersAuctions(Long userId,
        Long loginUserId,
        CursorRequestDto cursorRequestDto) {
        List<AuctionSimpleResponseDto> contents = auctionRepository.findAllUsersAuctions(
            userId, loginUserId, cursorRequestDto);
        boolean hasNext = contents.size() > cursorRequestDto.size();
        if (hasNext) {
            contents.remove(cursorRequestDto.size().intValue());
        }

        Long nextCursorId = null;
        if (hasNext && !contents.isEmpty()) {
            AuctionSimpleResponseDto lastItem = contents.get(contents.size() - 1);
            nextCursorId = lastItem.id();
        }
        return CursorPageResponseDto.of(
            CursorInfo.of(hasNext, nextCursorId, null),
            new SortInfo("createdAt", "desc"),
            contents
        );
    }

    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    @Override
    public AuctionBidResponseDto bidsOnAuctions(Long userId, Long auctionId,
        AuctionBidRequestDto auctionBidRequestDto, LocalDateTime arrivalTime) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        if (!isAuctionInProgress(auction.getAuctionStatus())) {
            throw new CustomException(ErrorCode.AUCTION_NOT_IN_PROGRESS);
        }

        if (validateOwner(auction, userId)) {
            throw new CustomException(ErrorCode.CANNOT_BID_OWN_AUCTION);
        }

        if (auctionBidRequestDto.requestPrice() < auction.getMinPrice()) {
            throw new CustomException(ErrorCode.BID_PRICE_TOO_LOW);
        }

        long serverPrice = calculateAndValidateServerPrice(auction, auctionBidRequestDto.requestPrice(), arrivalTime);

        if (!isUserBalanceSufficient(user.getBalance(), serverPrice)) {
            throw new CustomException(ErrorCode.USER_HAS_NO_MONEY);
        }

        if (auctionRedisService.isAuctionHasWinner(auctionId)) {
            throw new CustomException(ErrorCode.AUCTION_ALREADY_SOLD);
        }
        return auctionBidService.executeBidWithLock(userId, auctionId, auctionBidRequestDto,
            serverPrice);
    }

    @Override
    public List<AuctionReminderTarget> getAllAuctionReminderTargets(LocalDateTime now) {
        return auctionReminderRepository.findAuctionReminderTargets(now);
    }

    private boolean isUserBalanceSufficient(Long userBalance, Long auctionPrice) {
        return userBalance >= auctionPrice;
    }

    private boolean isAuctionInProgress(AuctionStatus auctionStatus) {
        return auctionStatus.equals(AuctionStatus.PROGRESS);
    }

    private boolean validateOwner(Auction auction, Long userId) {
        return userId.equals(auction.getUser().getId());
    }

    private void syncFinishedAuctionsToAi() {
        List<Long> finishedIds = auctionRepository.findRecentlyFinishedAuctionIds();

        if (!finishedIds.isEmpty()) {
            log.info("🗑️ 종료된 경매 {}건에 대해 벌크 삭제 요청", finishedIds.size());
            recommendService.deleteFromVectorDbBulkAsync("AUCTION", finishedIds);
        }
    }

    private long calculateAndValidateServerPrice(Auction auction, long requestPrice, LocalDateTime arrivalTime) {
        // 1. 경과 시간 및 하락 가격 계산
        long passedTime = Duration.between(auction.getStartAt(), arrivalTime).getSeconds();
        long dropPrice = passedTime > 0 ? passedTime * auction.getPriceDropPerSecond() : 0;

        // 2. 현재 서버 기준 경매가 산정
        long serverPrice = calculatePrice(auction, dropPrice);

        // 3. 요청 가격 유효성 검증 (허용 오차를 벗어나면 예외 발생)
        validPrice(requestPrice, serverPrice, auction.getPriceDropPerSecond());

        return serverPrice;
    }

    private long calculatePrice(Auction auction, long dropPrice) {
        long rawPrice = Math.max(auction.getStartPrice() - dropPrice, auction.getMinPrice());
        return Math.round(rawPrice / 10.0) * 10;
    }

    private void validPrice(long requestPrice, long serverPrice, long priceDropPerSecond) {
        long maxGap = priceDropPerSecond * ALLOWED_TIME_RANGE; // 허용 가능한 최대 금액 차이

        if (serverPrice - requestPrice > maxGap) {
            log.warn("입찰가 검증 실패: 서버가={}, 요청가={}, 허용오차={}", serverPrice, requestPrice, maxGap);
            throw new CustomException(ErrorCode.BID_PRICE_TOO_LOW);
        }
    }
}
