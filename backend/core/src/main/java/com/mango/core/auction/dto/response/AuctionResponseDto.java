package com.mango.core.auction.dto.response;

import com.mango.core.auction.entity.Auction;
import com.mango.core.auction.entity.AuctionStatus;
import java.time.LocalDateTime;

public record AuctionResponseDto (
    Long id,
    Long userId,
    Long categoryId,
    String title,
    String description,
    Long startPrice,
    Long minPrice,

    Integer freshness,
    LocalDateTime openAt,
    LocalDateTime startAt,
    LocalDateTime endAt,
    AuctionStatus auctionStatus
){

    public static AuctionResponseDto from(Auction auction) {
        return new AuctionResponseDto(
            auction.getId(),
            auction.getUser().getId(),
            auction.getCategory().getId(),
            auction.getTitle(),
            auction.getDescription(),
            auction.getStartPrice(),
            auction.getMinPrice(),
            auction.getFreshness(),
            auction.getOpenAt(),
            auction.getStartAt(),
            auction.getEndAt(),
            auction.getAuctionStatus()
        );
    }
}
