package com.mango.auction.auction.dto.response;

import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.media.dto.response.BoardMediaResponseDto;
import java.time.LocalDateTime;
import java.util.List;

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
    List<BoardMediaResponseDto> media,
    String mediaStatus,
    int totalMediaCount,
    int completedMediaCount,

    Boolean isOwner,
    Boolean isLiked
) {

    // 조회 시
    public static AuctionDetailResponseDto from(Auction auction, Long displayViewCount,
        Boolean isOwner, Boolean isLiked, List<BoardMediaResponseDto> media) {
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
            media,
            auction.getMediaStatus().name(),
            auction.getTotalMediaCount(),
            auction.getCompletedMediaCount(),
            isOwner,
            isLiked
        );
    }
}
