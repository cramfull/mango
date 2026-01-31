package com.mango.auction.auction.dto.response;

import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.category.dto.response.CategoryResponseDto;
import com.mango.auction.media.constant.MediaStatus;
import java.time.LocalDateTime;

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
    MediaStatus mediaStatus,
    int totalMediaCount,
    int completedMediaCount
) {

}
