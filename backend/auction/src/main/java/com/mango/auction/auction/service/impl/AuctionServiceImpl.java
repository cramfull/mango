package com.mango.auction.auction.service.impl;

import com.mango.auction.auction.aop.DistributedLock;
import com.mango.auction.auction.dto.query.AuctionReminderTarget;
import com.mango.auction.auction.dto.query.AuctionStatusUpdateDto;
import com.mango.auction.auction.dto.request.AuctionBidRequestDto;
import com.mango.auction.auction.dto.request.AuctionCreateRequestDto;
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
import com.mango.auction.auction.dto.response.RecentAuctionResponseDto;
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
import com.mango.auction.auction.service.AuctionRedisService;
import com.mango.auction.auction.service.AuctionService;
import com.mango.auction.balance.entity.AdminBalanceHistory;
import com.mango.auction.balance.entity.AdminBalanceType;
import com.mango.auction.balance.repository.AdminBalanceHistoryRepository;
import com.mango.auction.bid.entity.Bid;
import com.mango.auction.bid.service.BidService;
import com.mango.auction.bid.service.DeliveryService;
import com.mango.auction.category.entity.Category;
import com.mango.auction.category.repository.CategoryRepository;
import com.mango.auction.chat.entity.ChatRoom;
import com.mango.auction.chat.repository.ChatRoomRepository;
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
import com.mango.auction.media.entity.ProductMedia;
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
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import javax.swing.ListModel;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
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
    private final DeliveryService deliveryService;
    private final RecentAuctionRepository recentAuctionRepository;
    private final AdminBalanceHistoryRepository adminBalanceHistoryRepository;

    private final ProductMediaRepository productMediaRepository;
    private final MediaRepository mediaRepository;

    private final BidService bidService;
    private final NotificationService notificationService;
    private final MediaServiceClient mediaServiceClient;
    private final ChatRoomRepository chatRoomRepository;
    private final RecommendService recommendService;
    private final EntityManager entityManager;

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
            userId, auctionId).orElseThrow(()-> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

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
        List<AuctionSimpleResponseDto> contents = new ArrayList<>(auctionRepository.findAllWithCursor(userId,
            auctionRequestDto));

        // Lazy Update Logic (List View)
        List<Long> checkIds = contents.stream()
            .filter(dto -> dto.mediaStatus() != MediaStatus.COMPLETED &&
                           dto.mediaStatus() != MediaStatus.FAILED)
            .map(AuctionSimpleResponseDto::id)
            .toList();

        if (!checkIds.isEmpty()) {
            List<Auction> auctionsToCheck = auctionRepository.findAllWithMedia(checkIds);
            Map<Long, Auction> auctionMap = auctionsToCheck.stream()
                .collect(Collectors.toMap(Auction::getId, Function.identity()));

            // Update DTOs in place
            for (int i = 0; i < contents.size(); i++) {
                AuctionSimpleResponseDto dto = contents.get(i);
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
                        if (actualCompletedCount != auction.getCompletedMediaCount() || actualFailedCount > 0) {
                             auction.reconcileMediaStatus((int) actualCompletedCount, (int) actualFailedCount);
                             auctionRepository.save(auction);
                             updated = true;
                        }
                    }

                    // Reflect changes to DTO if updated
                    if (updated) {
                         contents.set(i, new AuctionSimpleResponseDto(
                             dto.id(), dto.title(), dto.thumbnailUrl(), dto.startPrice(), dto.minPrice(),
                             dto.viewCount(), dto.openAt(), dto.startAt(), dto.endAt(), dto.auctionStatus(),
                             dto.category(), dto.isOwner(), dto.isLiked(), dto.isReminder(), dto.reminderCount(),
                             dto.likeCount(),
                             auction.getMediaStatus(), // New Status
                             auction.getTotalMediaCount(), // New Count
                             auction.getCompletedMediaCount() // New Count
                         ));
                    }
                }
            }
        }

        boolean hasNext = contents.size() > auctionRequestDto.size();
        if (hasNext) {
            contents.remove(auctionRequestDto.size().intValue());
        }

        Long nextCursorId = null;
        if (hasNext && !contents.isEmpty()) {
            AuctionSimpleResponseDto lastItem = contents.get(contents.size() - 1);
            nextCursorId = lastItem.id();
        }

        return CursorPageResponseDto.of(
            CursorInfo.of(hasNext, nextCursorId, null),
            new SortInfo("createdAt", "desc"),
            contents);
    }

    @Override
    @Transactional(readOnly = true)
    public CursorPageResponseDto<AuctionLikeResponseDto> getAuctionLikesWithCursor(Long userId,
        CursorRequestDto cursorRequestDto) {
        List<AuctionLikeResponseDto> contents = auctionRepository.findAllLikesWithCursor(
            userId, cursorRequestDto);
        boolean hasNext = contents.size() > cursorRequestDto.size();
        if (hasNext) {
            contents.remove(cursorRequestDto.size().intValue());
        }

        Long nextCursorId = null;
        if (hasNext && !contents.isEmpty()) {
            AuctionLikeResponseDto lastItem = contents.get(contents.size() - 1);
            nextCursorId = lastItem.auctionLikeId();
        }
        return CursorPageResponseDto.of(
            CursorInfo.of(hasNext, nextCursorId, null),
            new SortInfo("createdAt", "desc"),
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
        Long userId, CursorRequestDto cursorRequestDto) {
        List<AuctionReminderResponseDto> contents = auctionRepository.findAllReminderWithCursor(
            userId, cursorRequestDto);
        boolean hasNext = contents.size() > cursorRequestDto.size();
        if (hasNext) {
            contents.remove(cursorRequestDto.size().intValue());
        }

        Long nextCursorId = null;
        if (hasNext && !contents.isEmpty()) {
            AuctionReminderResponseDto lastItem = contents.get(contents.size() - 1);
            nextCursorId = lastItem.auctionReminderId();
        }
        return CursorPageResponseDto.of(
            CursorInfo.of(hasNext, nextCursorId, null),
            new SortInfo("createdAt", "desc"),
            contents
        );
    }

    @Override
    public void updateAuctionStatus() {
        List<AuctionStatusUpdateDto> updatedTargets = auctionRepository.updateAndGetAuctionStatus();

        // TODO: updatedTargets 에서 데이터 뽑아서 사용하시면 됩니다!

        log.info("auction status 업데이트 숫자 : {}", updatedTargets.size());
        if (!updatedTargets.isEmpty()) {
            chatRoomRepository.updateChatRoomStatus();
        }

        entityManager.clear();

        updatedTargets.stream()
                .filter(auctionStatusUpdateDto -> auctionStatusUpdateDto.auctionStatus() == AuctionStatus.EXPIRED)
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

        auctionReminderRepository.save(
            AuctionReminder.builder()
                .user(userRepository.getReferenceById(userId))
                .auction(auction)
                .notifyAt(auction.getOpenAt().minusMinutes(1))
                .reminderType(ReminderType.OPEN)
                .build()
        );

        auctionReminderRepository.save(
            AuctionReminder.builder()
                .user(userRepository.getReferenceById(userId))
                .auction(auction)
                .notifyAt(auction.getStartAt().minusMinutes(1))
                .reminderType(ReminderType.PROGRESS)
                .build()
        );
    }

    @Override
    public void cancelAuctionReminder(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        boolean isExistsAuctionReminder = auctionReminderRepository.existsByUserIdAndAuctionIdAndReminderStatus(
            userId, auctionId, ReminderStatus.PENDING);

        if (!isExistsAuctionReminder) {
            throw new CustomException(ErrorCode.AUCTION_REMINDER_NOT_FOUND);
        }

        auctionReminderRepository.deleteAllByUserIdAndAuctionId(userId, auctionId);
    }

    @Override
    public CursorPageResponseDto<AuctionSimpleResponseDto> getUsersAuctions(Long userId, Long loginUserId,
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

    @Override
    public AuctionBidResponseDto bidsOnAuctions(Long userId, Long auctionId,
        AuctionBidRequestDto auctionBidRequestDto, LocalDateTime arrivalTime) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        if (validateOwner(auction, userId)) {
            throw new CustomException(ErrorCode.CANNOT_BID_OWN_AUCTION);
        }
        if (!isUserBalanceSufficient(user.getBalance(), auctionBidRequestDto.requestPrice())) {
            throw new CustomException(ErrorCode.USER_HAS_NO_MONEY);
        }
        if (!isAuctionInProgress(auction.getAuctionStatus())) {
            throw new CustomException(ErrorCode.AUCTION_NOT_IN_PROGRESS);
        }
        if (auctionRedisService.isAuctionHasWinner(auctionId)) {
            throw new CustomException(ErrorCode.AUCTION_ALREADY_SOLD);
        }

        return executeBidWithLock(userId, auctionId, auctionBidRequestDto, arrivalTime);
    }

    @Override
    public List<AuctionReminderTarget> getAllAuctionReminderTargets(LocalDateTime now) {
        return auctionReminderRepository.findAuctionReminderTargets(now);
    }

    @DistributedLock(key = "#auctionId")
    public AuctionBidResponseDto executeBidWithLock(Long userId, Long auctionId,
        AuctionBidRequestDto auctionBidRequestDto, LocalDateTime arrivalTime) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        boolean isRegistered = false;

        try {
            long serverPrice = calculatePrice(auction, arrivalTime);
            validPrice(auctionBidRequestDto.requestPrice(), serverPrice);

            isRegistered = auctionRedisService.addAuctionWinner(userId, auctionId);
            if (!isRegistered) {
                throw new CustomException(ErrorCode.AUCTION_ALREADY_SOLD);
            }

            // 낙찰 성공 로직
            // 결제
            User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
            user.payAuctionBids(serverPrice);
            // 낙찰 등록
            Bid bid = bidService.saveBid(user, auction, serverPrice);
            // 배송
            deliveryService.saveDelivery(bid, auctionBidRequestDto.addressId());
            // 경매 상태 변경
            auction.soldAuction();
            // 낙찰 알림 전송
            notificationService.sendBidResult(auction.getUser().getId(), bid.getId(),
                auction.getId(), auction.getTitle(), auction.getAuctionStatus());

            // 관리자 거래 기록 추가
            adminBalanceHistoryRepository.save(
                AdminBalanceHistory
                    .builder()
                    .userId(userId)
                    .adminBalanceType(AdminBalanceType.PAY)
                    .amount(serverPrice)
                    .build());

            Long savedAmount = auctionBidRequestDto.requestPrice() - serverPrice;
            return new AuctionBidResponseDto(bid.getId(), savedAmount, bid.getPrice());
        } catch (Exception e) {
            if (isRegistered) {
                auctionRedisService.deleteAuctionWinner(auctionId);
            }
            throw e;
        }
    }

    private long calculatePrice(Auction auction, LocalDateTime arrivalTime) {
        long passedTime = Duration.between(auction.getStartAt(), arrivalTime).getSeconds();
        if (passedTime < 0) {
            return auction.getStartPrice();
        }
        long dropPrice = passedTime * auction.getPriceDropPerSecond();
        return Math.max(auction.getStartPrice() - dropPrice, auction.getMinPrice());
    }

    private void validPrice(long requestPrice, long serverPrice) {
        if (requestPrice < serverPrice) {
            throw new CustomException(ErrorCode.BID_PRICE_TOO_LOW);
        }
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
}
