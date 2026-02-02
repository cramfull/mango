package com.mango.auction.bid.repository.query;

import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.bid.dto.response.BidSimpleResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import java.util.List;

public interface BidQueryRepository {

    List<BidSimpleResponseDto> findAllUsersBids(Long userId, CursorRequestDto cursorRequestDto);
}
