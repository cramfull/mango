package com.mango.auction.auction.dto.response;

import java.time.LocalDateTime;

public record AuctionLikeResponseDto (
    Long auctionLikeId,

    LocalDateTime createdAt,
    LocalDateTime modifiedAt,

    AuctionSimpleResponseDto auctionSimpleResponseDto

) {

}
