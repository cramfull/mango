package com.mango.auction.auction.dto.query;

import com.mango.auction.auction.entity.AuctionStatus;

public record AuctionStatusUpdateDto (
    Long userId,
    Long auctionId,
    String auctionTitle,
    AuctionStatus auctionStatus
){
}
