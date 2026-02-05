package com.mango.auction.bid.repository.query;

import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.bid.entity.Bid;
import com.mango.auction.common.dto.CursorRequestDto;
import java.util.List;
import java.util.Optional;

public interface BidQueryRepository {

    List<AuctionSimpleResponseDto> findAllUsersBids(Long userId, AuctionRequestDto auctionRequestDto);

    Optional<Bid> findBidFetch(Long bidId);
}
