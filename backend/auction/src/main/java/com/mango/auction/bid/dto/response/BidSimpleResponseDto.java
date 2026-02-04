package com.mango.auction.bid.dto.response;

import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.bid.entity.EscrowStatus;
import java.time.LocalDateTime;

public record BidSimpleResponseDto (
    Long id,
    Long price,
    EscrowStatus escrowStatus,
    LocalDateTime createdAt,

    AuctionSimpleResponseDto auctionSimpleResponseDto
){

}
