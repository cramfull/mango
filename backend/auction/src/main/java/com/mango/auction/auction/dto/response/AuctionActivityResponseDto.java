package com.mango.auction.auction.dto.response;

import java.util.List;

public record AuctionActivityResponseDto(
    List<Long> recentIdList,
    List<Long> likeIdList,
    List<Long> authoredIdList
) {

}

