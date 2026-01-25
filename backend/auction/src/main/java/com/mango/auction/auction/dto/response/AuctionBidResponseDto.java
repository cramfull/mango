package com.mango.auction.auction.dto.response;

public record AuctionBidResponseDto (
   Long bidId,
   Long savedAmount,
   Long realPrice
) {
}
