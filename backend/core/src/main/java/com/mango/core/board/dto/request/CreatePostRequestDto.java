package com.mango.core.board.dto.request;

import com.mango.core.board.entity.BoardType;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

public record CreatePostRequestDto(
    @NotBlank(message = "제목은 필수입니다.")
    @Size(max = 255, message = "제목은 255자 이내여야 합니다.")
    String title,

    @NotBlank(message = "내용은 필수입니다.")
    String content,

    @NotNull(message = "카테고리 ID는 필수입니다.")
    Long categoryId,

    @NotNull(message = "게시글 타입(BUY/BYE)은 필수입니다.")
    BoardType type,

    List<Long> imageIds,

    @Future(message = "종료일은 현재보다 미래여야 합니다.")
    LocalDateTime endAt
) {

}
