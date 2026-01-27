package com.mango.auction.auction.dto.request;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;

public record AuctionCreateRequestDto(
// 아마 Multipart로 이미지/영상도 받아야할 수 있음
    @NotNull
    Long categoryId,
    @NotBlank
    String title,
    @NotBlank
    String description,
    @NotNull
    Long startPrice,
    @NotNull
    Long minPrice,
    @Future
    @NotNull
    LocalDateTime startAt,
    @NotNull
    @Min(value = 0L)
    @Max(value = 100L)
    Integer freshness,

    List<Long> mediaIds
) {

}
