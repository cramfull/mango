package com.mango.core.board.dto.response;

import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
import java.time.LocalDateTime;

public record RecentBoardResponseDto(
    Long boardId,
    CategoryResponseDto category,
    BoardWriterResponseDto writer,
    String title,
    String thumbnailUrl,
    Long viewCount,

    Long agreeCount,
    Long disagreeCount,
    LocalDateTime viewedAt

) {

}
