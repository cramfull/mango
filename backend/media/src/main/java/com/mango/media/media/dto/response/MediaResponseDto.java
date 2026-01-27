package com.mango.media.media.dto.response;

import com.mango.media.media.entity.MediaStatus;
import com.mango.media.media.entity.MediaType;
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
