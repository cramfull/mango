package com.mango.core.board.dto.request;

import jakarta.validation.constraints.Size;
import java.util.List;

public record UpdateBoardRequestDto(
    @Size(max = 255, message = "제목은 255자 이내여야 합니다.")
    String title,

    String content,

    Long categoryId,

    List<Long> mediaIds

) {

}
