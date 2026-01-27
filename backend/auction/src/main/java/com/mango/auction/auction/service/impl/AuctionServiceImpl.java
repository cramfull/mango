package com.mango.auction.auction.service.impl;

import com.mango.auction.auction.aop.DistributedLock;
import com.mango.auction.auction.dto.request.AuctionBidRequestDto;
import com.mango.auction.auction.dto.request.AuctionCreateRequestDto;
import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.request.AuctionUpdateRequestDto;
import com.mango.auction.auction.dto.response.AuctionBidResponseDto;
import com.mango.auction.auction.dto.response.AuctionDetailResponseDto;
import com.mango.auction.auction.dto.response.AuctionLikeResponseDto;
import com.mango.auction.auction.dto.response.AuctionReminderResponseDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.auction.dto.response.RecentAuctionResponseDto;
import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.entity.AuctionLike;
import com.mango.auction.auction.entity.AuctionReminder;
import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.auction.entity.ReminderType;
import com.mango.auction.auction.repository.AuctionLikeRepository;
import com.mango.auction.auction.repository.AuctionReminderRepository;
import com.mango.auction.auction.repository.AuctionRepository;
import com.mango.auction.auction.service.AuctionRedisService;
import com.mango.auction.auction.service.AuctionService;
import com.mango.auction.bid.dto.response.BidResponseDto;
import com.mango.auction.bid.entity.Bid;
import com.mango.auction.bid.service.BidService;
import com.mango.auction.bid.service.DeliveryService;
import com.mango.auction.bid.service.impl.BidServiceImpl;
import com.mango.auction.category.entity.Category;
import com.mango.auction.category.repository.CategoryRepository;
import com.mango.auction.chat.entity.ChatRoom;
import com.mango.auction.common.dto.CursorInfo;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import com.mango.auction.common.dto.SortInfo;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import com.mango.auction.user.entity.User;
import com.mango.auction.user.repository.UserRepository;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    private final BidService bidService;

    @Override
    public AuctionDetailResponseDto createAuction(Long userId,
        AuctionCreateRequestDto auctionCreateRequestDto) {

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
        Category category = categoryRepository.findById(auctionCreateRequestDto.categoryId())
            .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));

        // 아마 이미지/영상 부분을 여기서 비동기로 업로드 호출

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
        
        auctionRepository.save(auction);

        return AuctionDetailResponseDto.from(auction, 0L, true, false);
    }

    @Override
    @Transactional(readOnly = true)
    public AuctionDetailResponseDto getAuction(Long auctionId, Long userId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        // redis 조회수 증가
        auctionRedisService.incrementViewCount(auctionId);
        Long viewCountDelta = auctionRedisService.getViewCountIncrement(auctionId);
        Long displayViewCount = auction.getViewCount() + viewCountDelta;

        // 최근 본 경매 추가

        Boolean isOwner = auction.getUser().getId().equals(userId);
        Boolean isLiked = auctionLikeRepository.existsByUserIdAndAuctionId(userId, auctionId);

        return AuctionDetailResponseDto.from(auction, displayViewCount, isOwner, isLiked);
    }

    @Override
    public AuctionDetailResponseDto updateAuction(Long userId, Long auctionId,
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

        Category category = categoryRepository.findById(auctionUpdateRequestDto.categoryId())
            .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));

        auction.update(category, auctionUpdateRequestDto.title(),
            auctionUpdateRequestDto.description(), auctionUpdateRequestDto.startPrice(),
            auctionUpdateRequestDto.minPrice(), auctionUpdateRequestDto.freshness(),
            auctionUpdateRequestDto.startAt());

        Long viewCountDelta = auctionRedisService.getViewCountIncrement(auctionId);
        Long displayViewCount = auction.getViewCount() + viewCountDelta;

        Boolean isLiked = auctionLikeRepository.existsByUserIdAndAuctionId(userId, auctionId);

        return AuctionDetailResponseDto.from(auction, displayViewCount, true, isLiked);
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

        auctionRepository.delete(auction);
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
    @Transactional(readOnly = true)
    public CursorPageResponseDto<AuctionSimpleResponseDto> getAuctionsWithCursor(Long userId,
        AuctionRequestDto auctionRequestDto) {
        List<AuctionSimpleResponseDto> contents = auctionRepository.findAllWithCursor(userId,
            auctionRequestDto);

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
    public CursorPageResponseDto<RecentAuctionResponseDto> getAuctionRecentWithCursor(Long userId,
        CursorRequestDto cursorRequestDto) {
        List<RecentAuctionResponseDto> contents = auctionRepository.findAllRecentWithCursor(
            userId, cursorRequestDto);
        boolean hasNext = contents.size() > cursorRequestDto.size();
        if (hasNext) {
            contents.remove(cursorRequestDto.size().intValue());
        }

        Long nextCursorId = null;
        if (hasNext && !contents.isEmpty()) {
            RecentAuctionResponseDto lastItem = contents.get(contents.size() - 1);
            nextCursorId = lastItem.auctionHistoryId();
        }
        return CursorPageResponseDto.of(
            CursorInfo.of(hasNext, nextCursorId, null),
            new SortInfo("createdAt", "desc"),
            contents
        );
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
        auctionRepository.updateAuctionStatus();
    }

    @Override
    public void addAuctionReminder(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        LocalDateTime now = LocalDateTime.now();
        if (auction.getStartAt().isBefore(now)) {
            throw new CustomException(ErrorCode.ALREADY_EXPIRED_AUCTION);
        }

        boolean isExisted = auctionReminderRepository.existsByUserIdAndAuctionId(userId, auctionId);
        if (isExisted) {
            throw new CustomException(ErrorCode.ALREADY_APPLIED_NOTIFICATION);
        }

        if (auction.getOpenAt().isBefore(now)) {
            auctionReminderRepository.save(
                AuctionReminder.builder()
                    .user(userRepository.getReferenceById(userId))
                    .auction(auction)
                    .reminderType(ReminderType.OPEN)
                    .build()
            );
        }

        auctionReminderRepository.save(
            AuctionReminder.builder()
                .user(userRepository.getReferenceById(userId))
                .auction(auction)
                .reminderType(ReminderType.PROGRESS)
                .build()
        );
    }

    @Override
    public void cancelAuctionReminder(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        AuctionReminder auctionReminder = auctionReminderRepository.findByUserIdAndAuctionId(userId,
                auction.getId())
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_REMINDER_NOT_FOUND));

        auctionReminderRepository.delete(auctionReminder);
    }

    @Override
    public CursorPageResponseDto<AuctionSimpleResponseDto> getUsersAuctions(Long userId,
        CursorRequestDto cursorRequestDto) {
        List<AuctionSimpleResponseDto> contents = auctionRepository.findAllUsersAuctions(
            userId, cursorRequestDto);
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
        if (isUserBalanceSufficient(user.getBalance(), auctionBidRequestDto.requestPrice())) {
            throw new CustomException(ErrorCode.USER_HAS_NO_MONEY);
        }
        if (isAuctionInProgress(auction.getAuctionStatus())) {
            throw new CustomException(ErrorCode.AUCTION_NOT_IN_PROGRESS);
        }
        if (Boolean.TRUE.equals(auctionRedisService.isAuctionHasWinner(auctionId))) {
            throw new CustomException(ErrorCode.AUCTION_ALREADY_SOLD);
        }

        return executeBidWithLock(userId, auctionId, auctionBidRequestDto, arrivalTime);
    }

    @DistributedLock(key = "#auctionId")
    public AuctionBidResponseDto executeBidWithLock(Long userId, Long auctionId,
        AuctionBidRequestDto auctionBidRequestDto, LocalDateTime arrivalTime) {
        Auction auction = auctionRepository.findById(auctionId).get();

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
            User user = userRepository.findById(userId).get();
            user.payAuctionBids(serverPrice);
            // 낙찰 등록
            Bid bid = bidService.saveBid(user, auction, serverPrice);
            // 배송
            deliveryService.saveDelivery(bid, auctionBidRequestDto.addressId());
            // 경매 상태 변경
            auction.soldAuction();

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
}
