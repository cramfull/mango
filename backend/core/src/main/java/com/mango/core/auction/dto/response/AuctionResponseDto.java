package com.mango.core.auction.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonInclude.Include;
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
    Long viewCount,
    LocalDateTime openAt,
    LocalDateTime startAt,
    LocalDateTime endAt,
    AuctionStatus auctionStatus,

    Boolean isOwner,
    Boolean isLiked
){
    // 조회 시
    public static AuctionResponseDto from(Auction auction, Long displayViewCount, Boolean isOwner, Boolean isLiked) {
        return new AuctionResponseDto(
            auction.getId(),
            auction.getUser().getId(),
            auction.getCategory().getId(),
            auction.getTitle(),
            auction.getDescription(),
            auction.getStartPrice(),
            auction.getMinPrice(),
            auction.getFreshness(),
            displayViewCount,
            auction.getOpenAt(),
            auction.getStartAt(),
            auction.getEndAt(),
            auction.getAuctionStatus(),
            isOwner,
            isLiked
        );
    }
}
