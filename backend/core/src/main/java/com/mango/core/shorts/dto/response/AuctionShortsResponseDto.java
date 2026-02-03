package com.mango.core.shorts.dto.response;

import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.media.dto.response.BoardMediaResponseDto;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
import java.time.LocalDateTime;

public record AuctionShortsResponseDto(
    Long id,
    BoardWriterResponseDto writer,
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

    Boolean isLiked,
    boolean isReminder
) {
    public enum AuctionStatus{
        READY,
        OPENED,
        PROGRESS,
        SOLD,
        EXPIRED
    }
}
