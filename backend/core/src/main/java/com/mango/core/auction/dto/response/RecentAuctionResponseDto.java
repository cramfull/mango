package com.mango.core.auction.dto.response;

import java.time.LocalDateTime;

public record RecentAuctionResponseDto(
    Long auctionHistoryId,
    LocalDateTime createdAt,
    LocalDateTime modifiedAt,
    AuctionSimpleResponseDto auction
) {

}
