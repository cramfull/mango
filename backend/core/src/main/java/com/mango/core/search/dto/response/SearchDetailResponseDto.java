package com.mango.core.search.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonInclude.Include;
import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.media.entity.MediaStatus;
import com.mango.core.search.entity.AuctionStatus;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
import java.time.LocalDateTime;

public record SearchDetailResponseDto(

    Long id,
    @JsonInclude(Include.NON_NULL)
    Long boardId,
    String title,
    String thumbnailUrl,
    Long viewCount,
    CategoryResponseDto category,
    LocalDateTime createdAt,
    MediaStatus mediaStatus,
    int totalMediaCount,
    int completedMediaCount,

    // Board specific
    @JsonInclude(Include.NON_NULL)
    Long commentCount,
    @JsonInclude(Include.NON_NULL)
    BoardWriterResponseDto writer,

    // Auction specific
    @JsonInclude(Include.NON_NULL)
    Long startPrice,
    @JsonInclude(Include.NON_NULL)
    Long minPrice,
    @JsonInclude(Include.NON_NULL)
    LocalDateTime openAt,
    @JsonInclude(Include.NON_NULL)
    LocalDateTime startAt,
    @JsonInclude(Include.NON_NULL)
    LocalDateTime endAt,
    @JsonInclude(Include.NON_NULL)
    AuctionStatus auctionStatus,
    @JsonInclude(Include.NON_NULL)
    String status,
    @JsonInclude(Include.NON_NULL)
    Boolean isOwner,
    @JsonInclude(Include.NON_NULL)
    Boolean isLiked
) {

}
