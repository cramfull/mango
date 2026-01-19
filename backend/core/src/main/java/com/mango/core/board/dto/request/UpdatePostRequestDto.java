package com.mango.core.board.dto.request;

import com.mango.core.board.entity.BoardType;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

public record UpdatePostRequestDto(
    @Size(max = 255, message = "제목은 255자 이내여야 합니다.")
    String title,

    String content,

    Long categoryId,

    List<Long> imageIds,

    @Future(message = "종료일은 미래 날짜여야 합니다.")
    LocalDateTime endAt
) {

}
