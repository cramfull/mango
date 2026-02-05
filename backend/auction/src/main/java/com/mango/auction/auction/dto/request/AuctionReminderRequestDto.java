package com.mango.auction.auction.dto.request;

import com.mango.auction.auction.constant.AuctionReminderSortType;

public record AuctionReminderRequestDto(
    Long cursorId,
    String cursorValue,
    Integer size,
    AuctionReminderSortType by
) {
    public AuctionReminderRequestDto {
        if (size == null || size < 1) size = 20;
        else if (size > 50) size = 50;

        if (by == null) by = AuctionReminderSortType.LATEST;
    }
}