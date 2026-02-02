package com.mango.auction.auction.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.category.dto.response.CategoryResponseDto;
import com.mango.auction.media.constant.MediaStatus;
import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record AuctionSimpleResponseDto(
    Long id,
    String title,
    String thumbnailUrl,
    Long startPrice,
    Long minPrice,
    Long viewCount,
    LocalDateTime openAt,
    LocalDateTime startAt,
    LocalDateTime endAt,
    AuctionStatus auctionStatus,
    CategoryResponseDto category,
    Boolean isOwner,
    Boolean isLiked,
    Boolean isReminder,
    Long reminderCount,
    Long likeCount,
    MediaStatus mediaStatus,
    int totalMediaCount,
    int completedMediaCount
) {
    public AuctionSimpleResponseDto withViewCount(Long newViewCount) {
        return new AuctionSimpleResponseDto(
            id(), title(), thumbnailUrl(), startPrice(), minPrice(),
            newViewCount,
            openAt(), startAt(), endAt(), auctionStatus(), category(),
            isOwner(), isLiked(), isReminder(), reminderCount(), likeCount(),
            mediaStatus(), totalMediaCount(), completedMediaCount()
        );
    }

    public AuctionSimpleResponseDto from(Auction auction) {
        return new AuctionSimpleResponseDto(
            auction.getId(),
            auction.getTitle(),
            null,
            auction.getStartPrice(),
            auction.getMinPrice(),
            auction.getViewCount(),
            auction.getOpenAt(),
            auction.getStartAt(),
            auction.getEndAt(),
            auction.getAuctionStatus(),
            CategoryResponseDto.from(auction.getCategory()),
            true,
            false,
            false,
            0L,
            0L,
            auction.getMediaStatus(),
            auction.getTotalMediaCount(),
            auction.getCompletedMediaCount()
        );
    }
}
