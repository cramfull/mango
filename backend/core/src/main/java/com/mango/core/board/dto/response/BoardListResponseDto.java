package com.mango.core.board.dto.response;

import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.media.entity.MediaStatus;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
import java.time.LocalDateTime;

public record BoardListResponseDto(
    Long boardId,
    String title,
    String thumbnailUrl,
    Long viewCount,
    Long commentCount,
    CategoryResponseDto category,
    BoardWriterResponseDto writer,
    LocalDateTime createdAt,
    MediaStatus mediaStatus,
    int totalMediaCount,
    int completedMediaCount,
    Double popularityScore
) {

}
