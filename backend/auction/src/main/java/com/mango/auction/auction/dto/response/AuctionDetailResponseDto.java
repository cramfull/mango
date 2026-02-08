package com.mango.auction.auction.dto.response;

import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.entity.AuctionStatus;
import java.time.LocalDateTime;

public record AuctionDetailResponseDto(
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
    public static AuctionDetailResponseDto from(Auction auction, Long displayViewCount, Boolean isOwner, Boolean isLiked) {
        return new AuctionDetailResponseDto(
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
