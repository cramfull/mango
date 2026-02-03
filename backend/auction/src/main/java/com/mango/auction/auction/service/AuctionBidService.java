package com.mango.auction.auction.service;

import com.mango.auction.auction.aop.DistributedLock;
import com.mango.auction.auction.dto.request.AuctionBidRequestDto;
import com.mango.auction.auction.dto.response.AuctionBidResponseDto;
import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.repository.AuctionLikeRepository;
import com.mango.auction.auction.repository.AuctionReminderRepository;
import com.mango.auction.auction.repository.AuctionRepository;
import com.mango.auction.auction.repository.RecentAuctionRepository;
import com.mango.auction.balance.entity.AdminBalanceHistory;
import com.mango.auction.balance.entity.AdminBalanceType;
import com.mango.auction.balance.repository.AdminBalanceHistoryRepository;
import com.mango.auction.bid.entity.Bid;
import com.mango.auction.bid.service.BidService;
import com.mango.auction.bid.service.DeliveryService;
import com.mango.auction.category.repository.CategoryRepository;
import com.mango.auction.chat.repository.ChatRoomRepository;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import com.mango.auction.media.client.MediaServiceClient;
import com.mango.auction.media.repository.MediaRepository;
import com.mango.auction.media.repository.ProductMediaRepository;
import com.mango.auction.notification.service.NotificationService;
import com.mango.auction.shorts.service.RecommendService;
import com.mango.auction.user.entity.User;
import com.mango.auction.user.repository.UserRepository;
import jakarta.persistence.EntityManager;
import java.time.Duration;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuctionBidService {

    private final UserRepository userRepository;
    private final AuctionRepository auctionRepository;
    private final AuctionRedisService auctionRedisService;
    private final DeliveryService deliveryService;
    private final AdminBalanceHistoryRepository adminBalanceHistoryRepository;
    private final BidService bidService;
    private final NotificationService notificationService;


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

}
