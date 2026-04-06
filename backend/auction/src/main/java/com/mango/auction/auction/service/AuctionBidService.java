package com.mango.auction.auction.service;

import com.mango.auction.balance.entity.Balance;
import com.mango.auction.balance.entity.BalanceType;
import com.mango.auction.balance.repository.BalanceRepository;
import com.mango.auction.common.aop.lock.DistributedLock;
import com.mango.auction.auction.dto.request.AuctionBidRequestDto;
import com.mango.auction.auction.dto.response.AuctionBidResponseDto;
import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.auction.repository.AuctionRepository;
import com.mango.auction.balance.entity.AdminBalanceHistory;
import com.mango.auction.balance.entity.AdminBalanceType;
import com.mango.auction.balance.repository.AdminBalanceHistoryRepository;
import com.mango.auction.bid.entity.Bid;
import com.mango.auction.bid.service.BidService;
import com.mango.auction.bid.service.DeliveryService;
import com.mango.auction.chat.dto.response.ChatResponseDto;
import com.mango.auction.chat.service.RedisPublisherService;
import com.mango.auction.common.aop.lock.LockType;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import com.mango.auction.notification.service.NotificationService;
import com.mango.auction.user.entity.User;
import com.mango.auction.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import java.time.Duration;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuctionBidService {

    private final UserRepository userRepository;
    private final AuctionRepository auctionRepository;
    private final AuctionRedisService auctionRedisService;
    private final DeliveryService deliveryService;
    private final AdminBalanceHistoryRepository adminBalanceHistoryRepository;
    private final BalanceRepository balanceRepository;
    private final BidService bidService;
    private final NotificationService notificationService;
    private final RedisPublisherService redisPublisherService;

    private static final long ALLOWED_TIME_RANGE = 2;

    @DistributedLock(type = LockType.AUCTION, key = "#auctionId")
    public AuctionBidResponseDto executeBidWithLock(Long userId, Long auctionId,
        AuctionBidRequestDto auctionBidRequestDto, long serverPrice) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        // 락 안에서도 상태 재검증
        if (!isAuctionInProgress(auction.getAuctionStatus())) {
            throw new CustomException(ErrorCode.AUCTION_NOT_IN_PROGRESS);
        }

        // 락 안에서도 SOLD면 즉시 종료
        if (auctionRedisService.isAuctionSold(auctionId)) {
            throw new CustomException(ErrorCode.AUCTION_ALREADY_SOLD);
        }

        boolean isRegistered = false;
        try {
            isRegistered = auctionRedisService.tryStartProcessing(userId, auctionId);
            if (!isRegistered) {
                throw new CustomException(ErrorCode.BID_PROCESS_BUSY);
            }

            // 낙찰 성공 로직 -----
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

            // SOLD 확정 캐시 기록
            auctionRedisService.markSold(auctionId, bid.getId(), Duration.ofHours(24));
            // processing 해제
            auctionRedisService.endProcessing(auctionId);

            // 실시간 상태 변경 알림 (채팅방)
            try {
                ChatResponseDto event = new ChatResponseDto(
                    null,
                    auction.getId(),
                    userId,
                    null,
                    "경매가 낙찰되었습니다.",
                    LocalDateTime.now(),
                    false,
                    "SYSTEM_EVENT",
                    AuctionStatus.SOLD.name()
                );
                redisPublisherService.publish(auction.getId(), event);
            } catch (Exception e) {
                log.error("낙찰 알림 발송 실패 : {}", e.getMessage());
            }

            // 낙찰 알림 전송
            notificationService.sendBidResult(auction.getUser().getId(), bid.getId(),
                auction.getId(), auction.getTitle(), auction.getAuctionStatus());

            // 거래 기록 추가
            balanceRepository.save(
                Balance.builder()
                    .user(user)
                    .balanceType(BalanceType.BID)
                    .typeRefId(bid.getId())
                    .description(auction.getTitle())
                    .build()
            );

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
                auctionRedisService.endProcessing(auctionId);
            }
            throw e;
        }
    }

    @Transactional
    public AuctionBidResponseDto bidWithPurePessimisticLock(
        Long userId,
        Long auctionId,
        AuctionBidRequestDto auctionBidRequestDto,
        LocalDateTime arrivalTime
    ) {

        // 경매 row에 비관적 락
        Auction auction = auctionRepository.findByIdWithPessimisticLock(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        // DB 상태 기준 검증
        if (!auction.getAuctionStatus().equals(AuctionStatus.PROGRESS)) {
            throw new CustomException(ErrorCode.AUCTION_NOT_IN_PROGRESS);
        }

        if (auction.getUser().getId().equals(userId)) {
            throw new CustomException(ErrorCode.CANNOT_BID_OWN_AUCTION);
        }

        // 가격 검증
        if (auctionBidRequestDto.requestPrice() < auction.getMinPrice()) {
            throw new CustomException(ErrorCode.BID_PRICE_TOO_LOW);
        }

        long serverPrice = calculateAndValidateServerPrice(auction, auctionBidRequestDto.requestPrice(), arrivalTime);
        // 하향식 경매 가격 계산 (arrivalTime 기준)

        // 유저 조회 (락 없이)
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        if (user.getBalance() < serverPrice) {
            throw new CustomException(ErrorCode.USER_HAS_NO_MONEY);
        }

        // 결제
        user.payAuctionBids(serverPrice);
        // 낙찰 저장
        Bid bid = bidService.saveBid(user, auction, serverPrice);
        deliveryService.saveDelivery(bid, auctionBidRequestDto.addressId());

        // 경매 상태 SOLD
        auction.soldAuction();

        // 거래 기록
        balanceRepository.save(
            Balance.builder()
                .user(user)
                .balanceType(BalanceType.BID)
                .typeRefId(bid.getId())
                .description(auction.getTitle())
                .build()
        );

        adminBalanceHistoryRepository.save(
            AdminBalanceHistory.builder()
                .userId(userId)
                .adminBalanceType(AdminBalanceType.PAY)
                .amount(serverPrice)
                .build()
        );

        return new AuctionBidResponseDto(
            bid.getId(),
            auctionBidRequestDto.requestPrice() - serverPrice,
            bid.getPrice()
        );
    }

    private boolean isAuctionInProgress(AuctionStatus auctionStatus) {
        return auctionStatus.equals(AuctionStatus.PROGRESS);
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
