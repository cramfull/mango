package com.mango.auction.bid.service.impl;


import com.mango.auction.auction.constant.AuctionSortType;
import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.auction.entity.Auction;
import com.mango.auction.balance.entity.AdminBalanceHistory;
import com.mango.auction.balance.entity.AdminBalanceType;
import com.mango.auction.balance.entity.Balance;
import com.mango.auction.balance.entity.BalanceType;
import com.mango.auction.balance.repository.AdminBalanceHistoryRepository;
import com.mango.auction.balance.repository.BalanceRepository;
import com.mango.auction.bid.dto.request.DeliveryUpdateRequestDto;
import com.mango.auction.bid.dto.response.BidResponseDto;
import com.mango.auction.bid.entity.Bid;
import com.mango.auction.bid.entity.Delivery;
import com.mango.auction.bid.repository.BidRepository;
import com.mango.auction.bid.repository.DeliveryRepository;
import com.mango.auction.bid.service.BidService;
import com.mango.auction.common.dto.CursorInfo;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import com.mango.auction.common.dto.SortInfo;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import com.mango.auction.notification.message.NotificationCode;
import com.mango.auction.notification.service.NotificationService;
import com.mango.auction.user.entity.Address;
import com.mango.auction.user.entity.User;
import com.mango.auction.user.repository.AddressRepository;
import com.mango.auction.user.repository.UserRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class BidServiceImpl implements BidService {

    private final UserRepository userRepository;
    private final BidRepository bidRepository;
    private final DeliveryRepository deliveryRepository;
    private final AddressRepository addressRepository;
    private final BalanceRepository balanceRepository;
    private final AdminBalanceHistoryRepository adminBalanceHistoryRepository;

    private final NotificationService notificationService;

    @Override
    public Bid saveBid(User user, Auction auction, Long price) {
        Bid bid = Bid.builder()
            .user(user)
            .auction(auction)
            .price(price)
            .build();
        bidRepository.save(bid);
        return bid;
    }

    @Transactional(readOnly=true)
    @Override
    public BidResponseDto getBidDetail(Long userId, Long bidId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        Bid bid = bidRepository.findBidFetch(bidId).orElseThrow(
            () -> new CustomException(ErrorCode.BID_NOT_FOUND));

        Long buyerId = bid.getUser().getId();
        Long sellerId = bid.getAuction().getUser().getId();

        if (!buyerId.equals(userId) && !sellerId.equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "유효하지 않은 접근입니다.");
        }
        Delivery delivery = deliveryRepository.findByBidId(bidId)
            .orElseThrow(()-> new CustomException(ErrorCode.DELIVERY_NOT_FOUND));

        Address userAddress = null;

        if (userId.equals(buyerId)) {
            userAddress = addressRepository.findByUserIdAndAddressAndAddressDetail(
                userId, delivery.getAddress(),
                delivery.getAddressDetail());
        }

        return (userAddress == null) ?
            BidResponseDto.from(bid, delivery) :
            BidResponseDto.from(bid, delivery, userAddress);
    }

    @Override
    public void updateBidsDelivery(Long userId, Long bidId, DeliveryUpdateRequestDto deliveryUpdateRequestDto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        Bid bid = bidRepository.findBidFetch(bidId).orElseThrow(
            () -> new CustomException(ErrorCode.BID_NOT_FOUND));

        if (!bidRepository.isSeller(userId, bidId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "유효하지 않은 접근입니다.");
        }
        Delivery delivery = deliveryRepository.findByBidId(bidId)
            .orElseThrow(()-> new CustomException(ErrorCode.DELIVERY_NOT_FOUND));

        boolean isDeliveryExist = (delivery.getCourier()==null) && (delivery.getTrackingNumber()==null);

        NotificationCode type = NotificationCode.DELIVERY_NEW;
        if(!isDeliveryExist){
            type = NotificationCode.DELIVERY_UPDATE;
        }

        delivery.updateBySeller(deliveryUpdateRequestDto.courier(),
            deliveryUpdateRequestDto.trackingNumber());

        notificationService.sendDeliveryResult(bid.getUser().getId(), bid.getId(),bid.getAuction().getTitle(), type);
    }

    @Override
    public void buyerConfirmBids(Long userId, Long bidId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        Bid bid = bidRepository.findBidFetch(bidId).orElseThrow(
            () -> new CustomException(ErrorCode.BID_NOT_FOUND));

        if (!bid.getUser().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "유효하지 않은 접근입니다.");
        }

        bid.updateEscrowStatusSettled();
        User seller = bidRepository.findSellerByBidId(bidId)
            .orElseThrow(() -> new CustomException(ErrorCode.BID_SELLER_NOT_FOUND, "경매 판매자를 찾을 수 없습니다."));

        seller.settleAuctionBids(bid.getPrice());

        Balance balance = Balance.builder()
            .user(seller)
            .balanceType(BalanceType.SETTLEMENT)
            .typeRefId(bid.getId())
            .description(bid.getAuction().getTitle())
            .build();

        balanceRepository.save(balance);

        adminBalanceHistoryRepository.save(
            AdminBalanceHistory.builder()
                .userId(userId)
                .adminBalanceType(AdminBalanceType.PAY)
                .amount(bid.getPrice() * -1L)
                .build()
        );
    }

    @Override
    public CursorPageResponseDto<AuctionSimpleResponseDto> getUsersBids(Long userId,
        AuctionRequestDto auctionRequestDto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        List<AuctionSimpleResponseDto> auctions = bidRepository.findAllUsersBids(userId, auctionRequestDto);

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
                lastItem.bid().id(),
                sortType.getValueExtractor().apply(lastItem)
            ),
            new SortInfo(sortType.name(), "SERVER_DEFAULT"),
            contents
        );
    }

}
