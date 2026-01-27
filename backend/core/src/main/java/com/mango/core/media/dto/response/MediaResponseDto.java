package com.mango.core.media.dto.response;

import com.mango.core.media.constant.MediaStatus;
import com.mango.core.media.entity.MediaType;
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
