package com.mango.core.shorts.dto.response;

import com.mango.core.board.dto.response.VoteDetailResponseDto;
import com.mango.core.board.entity.BoardType;
import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.media.dto.response.BoardMediaResponseDto;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
import java.time.LocalDateTime;

public record BoardShortsResponseDto(
    Long boardId,
    String title,
    BoardMediaResponseDto thumbnail,
    BoardType boardType,
    String content,
    Long viewCount,
    CategoryResponseDto category,
    BoardWriterResponseDto writer,
    VoteDetailResponseDto vote,

    LocalDateTime createdAt
) {

}
