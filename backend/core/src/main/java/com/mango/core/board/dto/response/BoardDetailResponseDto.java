package com.mango.core.board.dto.response;

import com.mango.core.board.entity.BoardType;
import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.common.dto.ListResponseDto;
import com.mango.core.media.dto.response.BoardMediaResponseDto;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
import java.time.LocalDateTime;

public record BoardDetailResponseDto(
    Long boardId,
    CategoryResponseDto category,
    BoardWriterResponseDto writer,
    String title,
    String content,
    BoardType type,
    Long viewCount,
    ListResponseDto<BoardMediaResponseDto> media,
    String mediaStatus,
    int totalMediaCount,
    int completedMediaCount,
    VoteDetailResponseDto vote,
    LocalDateTime createdAt,
    LocalDateTime modifiedAt,
    boolean isOwner,

    Long commentCount
) {

}
