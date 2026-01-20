package com.mango.core.board.dto.response;

import com.mango.core.board.entity.BoardType;
import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.common.dto.ListResponseDto;
import com.mango.core.image.dto.response.PostItemImageResponseDto;
import com.mango.core.user.dto.response.PostWriterResponseDto;
import java.time.LocalDateTime;
import java.util.List;

public record PostDetailResponseDto(
    Long boardId,
    CategoryResponseDto category,
    PostWriterResponseDto writer,
    String title,
    String content,
    BoardType type,
    Long viewCount,
    ListResponseDto<PostItemImageResponseDto> images,
    VoteDetailResponseDto vote,
    LocalDateTime createdAt,
    LocalDateTime modifiedAt
) {

}
