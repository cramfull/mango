package com.mango.core.board.dto.request;

import com.mango.core.board.entity.BoardType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record UpdateBoardRequestDto(
    @NotBlank(message = "제목은 필수입니다.")
    @Size(max = 30, message = "제목은 30자 이내여야 합니다.")
    String title,

    @NotBlank(message = "내용은 필수입니다.")
    @Size(max = 800, message = "내용은 800자 이내여야 합니다.")
    String content,

    Long categoryId,

    List<Long> mediaIds,

    BoardType type

) {

}
