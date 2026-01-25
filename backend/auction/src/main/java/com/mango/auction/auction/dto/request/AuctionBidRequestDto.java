package com.mango.auction.auction.dto.request;

import com.mango.auction.auction.dto.response.AuctionBidResponseDto;
import java.time.LocalDateTime;

public record AuctionBidRequestDto (
    Long requestPrice,
    Long addressId
) {

}
