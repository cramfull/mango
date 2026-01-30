package com.mango.auction.auction.dto.response;

import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.category.dto.response.CategoryResponseDto;
import com.mango.auction.media.dto.response.BoardMediaResponseDto;
import java.time.LocalDateTime;

public record AuctionShortsResponseDto(
    Long id,
    Long userId,
    CategoryResponseDto category,
    String title,
    String description,
    BoardMediaResponseDto thumbnail,
    Long startPrice,
    Long minPrice,
    Integer freshness,
    Long viewCount,
    LocalDateTime openAt,
    LocalDateTime startAt,
    LocalDateTime endAt,
    AuctionStatus status,

    Boolean isLiked
) {

}
