package com.mango.core.auction.dto.response;

import com.mango.core.auction.entity.AuctionStatus;
import com.mango.core.category.dto.response.CategoryResponseDto;
import java.time.LocalDateTime;

public record AuctionSimpleResponseDto (
    Long id,
    String title,
    Long startPrice,
    Long minPrice,
    Long viewCount,
    LocalDateTime openAt,
    LocalDateTime startAt,
    LocalDateTime endAt,
    AuctionStatus auctionStatus,
    CategoryResponseDto category,
    Boolean isOwner,
    Boolean isLiked
){

}
