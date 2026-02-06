package com.mango.auction.bid.repository.query;

import com.mango.auction.bid.dto.request.BidListRequestDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.bid.entity.Bid;
import java.util.List;
import java.util.Optional;

public interface BidQueryRepository {

    List<AuctionSimpleResponseDto> findAllUsersBids(Long userId, BidListRequestDto bidListRequestDto);

    Optional<Bid> findBidFetch(Long bidId);
}
