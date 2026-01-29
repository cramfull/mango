package com.mango.core.shorts.dto.request;

import com.mango.core.shorts.dto.response.AuctionActivityResponseDto;
import com.mango.core.shorts.dto.response.BoardActivityResponseDto;
import java.util.List;

public record PersonalItemRequestDto(
    List<Long> recentBoardIds,
    List<Long> auctionRecentIds,
    List<Long> auctionLikeIds,
    List<Long> excludeBoardIds,
    List<Long> excludeAuctionIds,
    int limit
) {

}
