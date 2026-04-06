package com.mango.auction.auction.dto.request;

import com.mango.auction.auction.constant.AuctionLikeSortType;

public record AuctionLikeRequestDto(
    Long cursorId,
    String cursorValue,
    Integer size,
    AuctionLikeSortType by
) {
    public AuctionLikeRequestDto {
        if (size == null || size < 1) size = 20;
        else if (size > 50) size = 50;

        if (by == null) by = AuctionLikeSortType.LATEST;
    }
}