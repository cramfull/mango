package com.mango.auction.bid.repository.query;

import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import java.util.List;

public interface BidQueryRepository {

    List<AuctionSimpleResponseDto> findAllUsersBids(Long userId);
}
