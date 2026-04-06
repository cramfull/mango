package com.mango.auction.media.dto.response;

import com.mango.auction.media.constant.MediaStatus;
import com.mango.auction.media.entity.MediaType;
import lombok.Builder;

@Builder
public record MediaResponseDto(
    Long id,
    String path,
    String thumbnailPath,
    MediaType type,
    MediaStatus status,
    Long userId
) {

}
