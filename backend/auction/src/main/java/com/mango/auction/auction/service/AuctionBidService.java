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

    private static final long ALLOWED_TIME_RANGE = 3;

    @DistributedLock(type = LockType.AUCTION, key = "#auctionId")
    public AuctionBidResponseDto executeBidWithLock(Long userId, Long auctionId,
        AuctionBidRequestDto auctionBidRequestDto, LocalDateTime arrivalTime) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        boolean isRegistered = false;

        try {
            long passedTime = Duration.between(auction.getStartAt(), arrivalTime).getSeconds();

            long dropPrice = 0;
            if (passedTime > 0) {
                dropPrice = passedTime * auction.getPriceDropPerSecond();
            }

            long serverPrice = calculatePrice(auction, dropPrice);
            validPrice(auctionBidRequestDto.requestPrice(), serverPrice, auction.getPriceDropPerSecond());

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
                auctionRedisService.deleteAuctionWinner(auctionId);
            }
            throw e;
        }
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
