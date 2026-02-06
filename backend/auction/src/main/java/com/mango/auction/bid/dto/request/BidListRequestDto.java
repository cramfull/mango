package com.mango.auction.bid.dto.request;


import com.mango.auction.auction.constant.BidSortType;

public record BidListRequestDto(
    Long cursorId,
    Integer size,
    BidSortType by
) {
    public BidListRequestDto {
        if (size == null || size < 1) size = 20;
        else if (size > 50) size = 50;

        if (by == null) by = BidSortType.LATEST;
    }
}