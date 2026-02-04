package com.mango.auction.bid.service;

import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.auction.entity.Auction;
import com.mango.auction.bid.dto.request.DeliveryUpdateRequestDto;
import com.mango.auction.bid.dto.response.BidResponseDto;
import com.mango.auction.bid.dto.response.BidSimpleResponseDto;
import com.mango.auction.bid.entity.Bid;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import com.mango.auction.user.entity.User;
import java.util.List;

public interface BidService {

    Bid saveBid(User user, Auction auction, Long price);

    BidResponseDto getBidDetail(Long userId, Long bidId);

    void updateBidsDelivery(Long userId, Long bidId, DeliveryUpdateRequestDto deliveryUpdateRequestDto);

    void buyerConfirmBids(Long userId, Long bidId);

    CursorPageResponseDto<BidSimpleResponseDto> getUsersBids(Long userId,
        CursorRequestDto cursorRequestDto);
}
